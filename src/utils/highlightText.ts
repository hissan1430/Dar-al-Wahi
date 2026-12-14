import type { PassageHighlight } from '../hooks/useHighlights';

export interface TextHighlightRange {
  start: number;
  end: number;
  highlight: PassageHighlight;
}

/**
 * Normalizes a single character for resilient excerpt matching across
 * curly/straight quotes, typography dashes, and case differences.
 */
function normalizeMatchChar(ch: string): string {
  if (ch === '\u2018' || ch === '\u2019' || ch === '\u02BC' || ch === '\u02BB') return "'";
  if (ch === '\u201C' || ch === '\u201D') return '"';
  if (ch === '\u2013' || ch === '\u2014') return '-';
  if (ch === '\u00A0') return ' ';
  return ch.toLowerCase();
}

/**
 * Builds a whitespace-collapsed normalized string along with a parallel array
 * mapping each normalized index back to its original character offset in `source`.
 */
function buildNormalizedIndexMap(source: string): {
  norm: string;
  map: number[];
} {
  let norm = '';
  const map: number[] = [];
  let prevWasSpace = true;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      if (!prevWasSpace) {
        norm += ' ';
        map.push(i);
        prevWasSpace = true;
      }
    } else {
      norm += normalizeMatchChar(ch);
      map.push(i);
      prevWasSpace = false;
    }
  }

  if (norm.endsWith(' ')) {
    norm = norm.slice(0, -1);
    map.pop();
  }

  return { norm, map };
}

function normalizeExcerptString(excerpt: string): string {
  return buildNormalizedIndexMap(excerpt).norm;
}

/**
 * Finds non-overlapping highlight intervals inside a plain string `text`.
 * Supports full matches as well as boundary matches when a user's highlight
 * spanned across adjacent paragraphs.
 */
export function findHighlightRangesInText(
  text: string,
  highlights: PassageHighlight[]
): TextHighlightRange[] {
  if (!text || highlights.length === 0) return [];

  const { norm, map } = buildNormalizedIndexMap(text);
  if (!norm) return [];

  const rawRanges: TextHighlightRange[] = [];

  for (const hl of highlights) {
    const target = normalizeExcerptString(hl.excerpt);
    if (target.length < 4) continue;

    let matchNormIdx = norm.indexOf(target);
    let matchNormLen = target.length;

    // Cross-paragraph fallback: check if the start or end of a long excerpt lands inside this block
    if (matchNormIdx === -1 && target.length >= 28 && norm.length >= 16) {
      const leadProbe = target.slice(0, Math.min(28, target.length));
      const leadIdx = norm.indexOf(leadProbe);
      if (leadIdx !== -1 && norm.length - leadIdx >= 16) {
        // Check if the remainder of this block matches a prefix of `target`
        const blockSuffix = norm.slice(leadIdx);
        if (target.startsWith(blockSuffix)) {
          matchNormIdx = leadIdx;
          matchNormLen = blockSuffix.length;
        }
      }

      if (matchNormIdx === -1) {
        const tailProbe = target.slice(-Math.min(28, target.length));
        const tailIdx = norm.indexOf(tailProbe);
        if (tailIdx !== -1) {
          const blockPrefix = norm.slice(0, tailIdx + tailProbe.length);
          if (target.endsWith(blockPrefix) && blockPrefix.length >= 16) {
            matchNormIdx = 0;
            matchNormLen = blockPrefix.length;
          }
        }
      }
    }

    if (matchNormIdx === -1) continue;

    const origStart = map[matchNormIdx];
    const lastNormIdx = Math.min(matchNormIdx + matchNormLen - 1, map.length - 1);
    const origEnd = map[lastNormIdx] + 1;

    if (origStart !== undefined && origEnd > origStart) {
      rawRanges.push({ start: origStart, end: origEnd, highlight: hl });
    }
  }

  if (rawRanges.length === 0) return [];

  // Sort by start offset, preferring longer spans when starting at the same position
  rawRanges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: TextHighlightRange[] = [];
  for (const r of rawRanges) {
    const prev = merged[merged.length - 1];
    if (!prev || r.start >= prev.end) {
      merged.push(r);
    } else if (r.end > prev.end) {
      merged.push({ start: prev.end, end: r.end, highlight: r.highlight });
    }
  }

  return merged;
}

/**
 * Produces a per-character highlight lookup array for a plain string so rich
 * inline parsers (such as bold/italic/Arabic/superscript tokenizers) can wrap
 * any matching text slice in `<mark>` even across inline formatting boundaries.
 */
export function buildHighlightCharMask(
  visiblePlainText: string,
  highlights: PassageHighlight[]
): (PassageHighlight | null)[] | null {
  if (!visiblePlainText || highlights.length === 0) return null;
  const ranges = findHighlightRangesInText(visiblePlainText, highlights);
  if (ranges.length === 0) return null;

  const mask = new Array<PassageHighlight | null>(visiblePlainText.length).fill(null);
  for (const r of ranges) {
    for (let i = r.start; i < r.end && i < mask.length; i++) {
      mask[i] = r.highlight;
    }
  }
  return mask;
}

/**
 * Pure string-to-string HTML highlight injector using in-memory DOMParser.
 * Safely wraps saved highlight excerpts across inline tags (<strong>, <em>, etc.)
 * and paragraphs into clickable `<mark class="passage-mark">` elements before
 * rendering via dangerouslySetInnerHTML, avoiding any live React DOM mutation.
 */
export function applyHighlightsToHtml(
  html: string,
  highlights: PassageHighlight[]
): string {
  if (!html || highlights.length === 0 || typeof DOMParser === 'undefined') {
    return html;
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const root = doc.body;

    // Collect eligible text nodes, skipping footnote panels, superscripts, buttons, and existing marks
    const textNodes: Text[] = [];
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode() as Text | null;
    while (node) {
      const parent = node.parentElement;
      if (
        parent &&
        !parent.closest('#footnotes-dropdown, sup, button, mark, script, style') &&
        node.nodeValue &&
        node.nodeValue.length > 0
      ) {
        textNodes.push(node);
      }
      node = walker.nextNode() as Text | null;
    }

    if (textNodes.length === 0) return html;

    // Build a global normalized character map across all eligible text nodes
    interface NormCharRef {
      nodeIdx: number;
      charOffset: number;
    }
    let norm = '';
    const refs: NormCharRef[] = [];
    let prevWasSpace = true;

    const BLOCK_TAGS = new Set([
      'P',
      'DIV',
      'BLOCKQUOTE',
      'LI',
      'TR',
      'H1',
      'H2',
      'H3',
      'H4',
      'H5',
      'H6',
      'BR',
    ]);

    let prevBlock: Element | null = null;

    for (let nIdx = 0; nIdx < textNodes.length; nIdx++) {
      const tNode = textNodes[nIdx];
      let blockParent: Element | null = tNode.parentElement;
      while (blockParent && blockParent !== root && !BLOCK_TAGS.has(blockParent.tagName)) {
        blockParent = blockParent.parentElement;
      }

      // Insert a synthetic space boundary between distinct block elements
      if (prevBlock && blockParent !== prevBlock && !prevWasSpace) {
        norm += ' ';
        refs.push({ nodeIdx: -1, charOffset: -1 });
        prevWasSpace = true;
      }
      prevBlock = blockParent;

      const val = tNode.nodeValue || '';
      for (let i = 0; i < val.length; i++) {
        const ch = val[i];
        if (/\s/.test(ch)) {
          if (!prevWasSpace) {
            norm += ' ';
            refs.push({ nodeIdx: nIdx, charOffset: i });
            prevWasSpace = true;
          }
        } else {
          norm += normalizeMatchChar(ch);
          refs.push({ nodeIdx: nIdx, charOffset: i });
          prevWasSpace = false;
        }
      }
    }

    // Track per-text-node slices to wrap
    interface NodeSlice {
      start: number;
      end: number;
      highlight: PassageHighlight;
    }
    const slicesByNode = new Map<number, NodeSlice[]>();

    for (const hl of highlights) {
      const target = normalizeExcerptString(hl.excerpt);
      if (target.length < 4) continue;

      const idx = norm.indexOf(target);
      if (idx === -1) continue;

      const endNorm = Math.min(idx + target.length, refs.length);

      // Group consecutive characters belonging to the same text node
      let activeNodeIdx = -1;
      let spanStart = -1;
      let spanEnd = -1;

      const flushSpan = () => {
        if (activeNodeIdx !== -1 && spanStart !== -1 && spanEnd > spanStart) {
          const list = slicesByNode.get(activeNodeIdx) || [];
          list.push({ start: spanStart, end: spanEnd, highlight: hl });
          slicesByNode.set(activeNodeIdx, list);
        }
        activeNodeIdx = -1;
        spanStart = -1;
        spanEnd = -1;
      };

      for (let k = idx; k < endNorm; k++) {
        const ref = refs[k];
        if (ref.nodeIdx === -1) {
          flushSpan();
          continue;
        }
        if (ref.nodeIdx !== activeNodeIdx) {
          flushSpan();
          activeNodeIdx = ref.nodeIdx;
          spanStart = ref.charOffset;
          spanEnd = ref.charOffset + 1;
        } else {
          spanEnd = ref.charOffset + 1;
        }
      }
      flushSpan();
    }

    if (slicesByNode.size === 0) return html;

    // Replace each affected text node with a fragment containing plain text & <mark> elements
    for (const [nodeIdx, rawSlices] of slicesByNode.entries()) {
      const tNode = textNodes[nodeIdx];
      const val = tNode.nodeValue || '';
      if (!val || !tNode.parentNode) continue;

      rawSlices.sort((a, b) => a.start - b.start || b.end - a.end);
      const cleanSlices: NodeSlice[] = [];
      for (const s of rawSlices) {
        const prev = cleanSlices[cleanSlices.length - 1];
        if (!prev || s.start >= prev.end) {
          cleanSlices.push(s);
        } else if (s.end > prev.end) {
          cleanSlices.push({ start: prev.end, end: s.end, highlight: s.highlight });
        }
      }

      const frag = doc.createDocumentFragment();
      let cursor = 0;

      for (const s of cleanSlices) {
        if (s.start > cursor) {
          frag.appendChild(doc.createTextNode(val.slice(cursor, s.start)));
        }
        const mark = doc.createElement('mark');
        mark.className = 'passage-mark';
        mark.setAttribute('data-highlight-id', s.highlight.id);
        mark.setAttribute('data-highlight-color', s.highlight.color);
        if (s.highlight.note.trim()) {
          mark.setAttribute('data-has-note', 'true');
        }
        mark.setAttribute(
          'title',
          s.highlight.note.trim()
            ? 'Click to view or edit highlight note'
            : 'Click to add a note or edit highlight'
        );
        mark.textContent = val.slice(s.start, s.end);
        frag.appendChild(mark);
        cursor = s.end;
      }

      if (cursor < val.length) {
        frag.appendChild(doc.createTextNode(val.slice(cursor)));
      }

      tNode.parentNode.replaceChild(frag, tNode);
    }

    return root.innerHTML;
  } catch {
    return html;
  }
}
