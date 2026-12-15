import type { PassageHighlight } from '../hooks/useHighlights';

export interface TextHighlightRange {
  start: number;
  end: number;
  highlight: PassageHighlight;
}

const SUPERSCRIPT_CHAR_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹]/;
const INVISIBLE_CHAR_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/;

/**
 * Normalizes a single character for resilient excerpt matching across
 * curly/straight quotes, typography dashes, non-breaking spaces, and case differences.
 */
function normalizeMatchChar(ch: string): string {
  if (ch === '\u2018' || ch === '\u2019' || ch === '\u02BC' || ch === '\u02BB') return "'";
  if (ch === '\u201C' || ch === '\u201D') return '"';
  if (ch === '\u2013' || ch === '\u2014' || ch === '\u2212') return '-';
  if (ch === '\u00A0') return ' ';
  return ch.toLowerCase();
}

/**
 * Builds both:
 * 1) a whitespace-collapsed normalized string (`norm`) + index map back to `source`
 * 2) a whitespace-free, superscript-stripped compact string (`compact`) + index map back to `source`
 *
 * The compact map guarantees exact matching even when browser `Selection.toString()`
 * inserts/omits whitespace around inline elements (`<button>`, `<em>`, `<br>`, `<sup>`)
 * or includes/excludes superscript footnote digits.
 */
function buildTextIndexMaps(source: string): {
  norm: string;
  normMap: number[];
  compact: string;
  compactMap: number[];
} {
  let norm = '';
  const normMap: number[] = [];
  let compact = '';
  const compactMap: number[] = [];
  let prevWasSpace = true;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (INVISIBLE_CHAR_RE.test(ch)) continue;

    if (/\s/.test(ch) || ch === '\u00A0') {
      if (!prevWasSpace) {
        norm += ' ';
        normMap.push(i);
        prevWasSpace = true;
      }
      continue;
    }

    const mapped = normalizeMatchChar(ch);
    norm += mapped;
    normMap.push(i);
    prevWasSpace = false;

    if (!SUPERSCRIPT_CHAR_RE.test(ch) && ch !== '*') {
      compact += mapped;
      compactMap.push(i);
    }
  }

  if (norm.endsWith(' ')) {
    norm = norm.slice(0, -1);
    normMap.pop();
  }

  return { norm, normMap, compact, compactMap };
}

/**
 * Checks whether a boundary overlap inside a block aligns cleanly to a word boundary
 * (or punctuation/non-letter boundary) so partial cross-paragraph matches never clip
 * mid-word accidentally.
 */
function isWordBoundaryBefore(str: string, index: number): boolean {
  if (index <= 0) return true;
  const prev = str[index - 1];
  const curr = str[index];
  return /[\s.,;:!?()[\]{}"'“”‘’—–\-/\\]/.test(prev) || /[\s.,;:!?()[\]{}"'“”‘’—–\-/\\]/.test(curr);
}

function isWordBoundaryAfter(str: string, endIndex: number): boolean {
  if (endIndex >= str.length) return true;
  const prev = str[endIndex - 1];
  const next = str[endIndex];
  return /[\s.,;:!?()[\]{}"'“”‘’—–\-/\\]/.test(prev) || /[\s.,;:!?()[\]{}"'“”‘’—–\-/\\]/.test(next);
}

function findLongestPrefixSuffixOverlap(blockNorm: string, targetNorm: string): number {
  const maxLen = Math.min(blockNorm.length, targetNorm.length);
  const minLen = 6;
  for (let len = maxLen; len >= minLen; len--) {
    const startIdx = blockNorm.length - len;
    if (!isWordBoundaryBefore(blockNorm, startIdx)) continue;
    const suffix = blockNorm.slice(startIdx);
    if (targetNorm.startsWith(suffix)) {
      return startIdx;
    }
  }
  return -1;
}

function findLongestSuffixPrefixOverlap(blockNorm: string, targetNorm: string): number {
  const maxLen = Math.min(blockNorm.length, targetNorm.length);
  const minLen = 6;
  for (let len = maxLen; len >= minLen; len--) {
    if (!isWordBoundaryAfter(blockNorm, len)) continue;
    const prefix = blockNorm.slice(0, len);
    if (targetNorm.endsWith(prefix)) {
      return len;
    }
  }
  return -1;
}

/**
 * Finds non-overlapping highlight intervals inside a plain string `text`.
 * Supports:
 * - Exact single-block matches (whitespace-aware & compact/superscript-resilient)
 * - Middle-block matches (entire block sits inside a multi-paragraph highlight)
 * - Cross-paragraph boundary matches (start or end of a highlight spans into this block)
 */
export function findHighlightRangesInText(
  text: string,
  highlights: PassageHighlight[]
): TextHighlightRange[] {
  if (!text || highlights.length === 0) return [];

  const { norm, normMap, compact, compactMap } = buildTextIndexMaps(text);
  if (!norm && !compact) return [];

  const rawRanges: TextHighlightRange[] = [];

  for (const hl of highlights) {
    const targetMaps = buildTextIndexMaps(hl.excerpt);
    const targetNorm = targetMaps.norm;
    const targetCompact = targetMaps.compact;
    if (targetNorm.length < 2 && targetCompact.length < 2) continue;

    let origStart: number | undefined;
    let origEnd: number | undefined;

    // 1. Exact whitespace-normalized match
    if (targetNorm.length >= 2) {
      const idx = norm.indexOf(targetNorm);
      if (idx !== -1) {
        origStart = normMap[idx];
        const lastIdx = Math.min(idx + targetNorm.length - 1, normMap.length - 1);
        origEnd = normMap[lastIdx] + 1;
      }
    }

    // 2. Compact (space-free & superscript-stripped) exact match
    if (origStart === undefined && targetCompact.length >= 3 && compact.length >= targetCompact.length) {
      const cIdx = compact.indexOf(targetCompact);
      if (cIdx !== -1) {
        origStart = compactMap[cIdx];
        const lastCIdx = Math.min(cIdx + targetCompact.length - 1, compactMap.length - 1);
        origEnd = compactMap[lastCIdx] + 1;
      }
    }

    // 3. Whole-block contained inside a longer multi-paragraph highlight
    if (origStart === undefined && norm.length >= 6 && targetNorm.length > norm.length) {
      const wholeIdx = targetNorm.indexOf(norm);
      if (
        wholeIdx !== -1 &&
        isWordBoundaryBefore(targetNorm, wholeIdx) &&
        isWordBoundaryAfter(targetNorm, wholeIdx + norm.length)
      ) {
        origStart = normMap[0];
        origEnd = normMap[normMap.length - 1] + 1;
      }
    }

    // 4. Cross-paragraph boundary matches (tail of this block starts the highlight, or head ends it)
    if (origStart === undefined && targetNorm.length >= 10 && norm.length >= 6) {
      const startInBlock = findLongestPrefixSuffixOverlap(norm, targetNorm);
      if (startInBlock !== -1) {
        origStart = normMap[startInBlock];
        origEnd = normMap[normMap.length - 1] + 1;
      } else {
        const endInBlock = findLongestSuffixPrefixOverlap(norm, targetNorm);
        if (endInBlock !== -1) {
          origStart = normMap[0];
          origEnd = normMap[endInBlock - 1] + 1;
        }
      }
    }

    if (origStart !== undefined && origEnd !== undefined && origEnd > origStart) {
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

interface HtmlTextNodeEntry {
  node: Text;
  isSup: boolean;
}

interface NormCharRef {
  nodeIdx: number;
  charOffset: number;
}

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'BLOCKQUOTE',
  'LI',
  'TR',
  'TD',
  'TH',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BR',
  'HR',
  'SECTION',
  'ARTICLE',
  'FIGCAPTION',
]);

function buildHtmlStreamMaps(
  entries: HtmlTextNodeEntry[],
  root: HTMLElement,
  includeSup: boolean
): {
  norm: string;
  normRefs: NormCharRef[];
  compact: string;
  compactRefs: NormCharRef[];
} {
  let norm = '';
  const normRefs: NormCharRef[] = [];
  let compact = '';
  const compactRefs: NormCharRef[] = [];
  let prevWasSpace = true;
  let prevBlock: Element | null = null;

  for (let nIdx = 0; nIdx < entries.length; nIdx++) {
    const entry = entries[nIdx];
    if (!includeSup && entry.isSup) continue;

    const tNode = entry.node;
    let blockParent: Element | null = tNode.parentElement;
    while (blockParent && blockParent !== root && !BLOCK_TAGS.has(blockParent.tagName)) {
      blockParent = blockParent.parentElement;
    }

    if (prevBlock && blockParent !== prevBlock && !prevWasSpace) {
      norm += ' ';
      normRefs.push({ nodeIdx: -1, charOffset: -1 });
      prevWasSpace = true;
    }
    prevBlock = blockParent;

    const val = tNode.nodeValue || '';
    for (let i = 0; i < val.length; i++) {
      const ch = val[i];
      if (INVISIBLE_CHAR_RE.test(ch)) continue;

      if (/\s/.test(ch) || ch === '\u00A0') {
        if (!prevWasSpace) {
          norm += ' ';
          normRefs.push({ nodeIdx: nIdx, charOffset: i });
          prevWasSpace = true;
        }
        continue;
      }

      const mapped = normalizeMatchChar(ch);
      norm += mapped;
      normRefs.push({ nodeIdx: nIdx, charOffset: i });
      prevWasSpace = false;

      if (!SUPERSCRIPT_CHAR_RE.test(ch) && ch !== '*') {
        compact += mapped;
        compactRefs.push({ nodeIdx: nIdx, charOffset: i });
      }
    }
  }

  return { norm, normRefs, compact, compactRefs };
}

/**
 * Pure string-to-string HTML highlight injector using in-memory DOMParser.
 * Safely wraps saved highlight excerpts across inline tags (<strong>, <em>, <span>, etc.),
 * footnote superscripts (<sup>), and paragraph boundaries into clickable
 * `<mark class="passage-mark">` elements before rendering via dangerouslySetInnerHTML.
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

    // Collect eligible text nodes, flagging <sup> nodes so selections crossing footnotes
    // still match accurately without wrapping the superscript badge itself
    const entries: HtmlTextNodeEntry[] = [];
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode() as Text | null;
    while (node) {
      const parent = node.parentElement;
      if (
        parent &&
        !parent.closest('#footnotes-dropdown, button, mark, script, style') &&
        node.nodeValue &&
        node.nodeValue.length > 0
      ) {
        entries.push({
          node,
          isSup: Boolean(parent.closest('sup')),
        });
      }
      node = walker.nextNode() as Text | null;
    }

    if (entries.length === 0) return html;

    const withoutSup = buildHtmlStreamMaps(entries, root, false);
    const withSup = buildHtmlStreamMaps(entries, root, true);

    interface NodeSlice {
      start: number;
      end: number;
      highlight: PassageHighlight;
    }
    const slicesByNode = new Map<number, NodeSlice[]>();

    const recordSpanFromRefs = (
      refs: NormCharRef[],
      startIdx: number,
      endIdx: number,
      hl: PassageHighlight
    ) => {
      let activeNodeIdx = -1;
      let spanStart = -1;
      let spanEnd = -1;

      const flushSpan = () => {
        if (activeNodeIdx !== -1 && spanStart !== -1 && spanEnd > spanStart) {
          const entry = entries[activeNodeIdx];
          if (entry && !entry.isSup) {
            const list = slicesByNode.get(activeNodeIdx) || [];
            list.push({ start: spanStart, end: spanEnd, highlight: hl });
            slicesByNode.set(activeNodeIdx, list);
          }
        }
        activeNodeIdx = -1;
        spanStart = -1;
        spanEnd = -1;
      };

      const clampedEnd = Math.min(endIdx, refs.length);
      for (let k = startIdx; k < clampedEnd; k++) {
        const ref = refs[k];
        if (ref.nodeIdx === -1 || entries[ref.nodeIdx]?.isSup) {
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
    };

    for (const hl of highlights) {
      const targetMaps = buildTextIndexMaps(hl.excerpt);
      const targetNorm = targetMaps.norm;
      const targetCompact = targetMaps.compact;
      if (targetNorm.length < 2 && targetCompact.length < 2) continue;

      let matched = false;

      // Pass 1: exact whitespace-normalized match excluding <sup>
      if (targetNorm.length >= 2) {
        const idx = withoutSup.norm.indexOf(targetNorm);
        if (idx !== -1) {
          recordSpanFromRefs(withoutSup.normRefs, idx, idx + targetNorm.length, hl);
          matched = true;
        }
      }

      // Pass 2: exact whitespace-normalized match including <sup> (for selections across footnotes)
      if (!matched && targetNorm.length >= 2) {
        const idx = withSup.norm.indexOf(targetNorm);
        if (idx !== -1) {
          recordSpanFromRefs(withSup.normRefs, idx, idx + targetNorm.length, hl);
          matched = true;
        }
      }

      // Pass 3: compact (space-free & superscript-stripped) match excluding <sup>
      if (!matched && targetCompact.length >= 3) {
        const idx = withoutSup.compact.indexOf(targetCompact);
        if (idx !== -1) {
          recordSpanFromRefs(withoutSup.compactRefs, idx, idx + targetCompact.length, hl);
          matched = true;
        }
      }

      // Pass 4: compact match including <sup> (handles ASCII footnote digits inside <sup>)
      if (!matched && targetCompact.length >= 3) {
        const idx = withSup.compact.indexOf(targetCompact);
        if (idx !== -1) {
          recordSpanFromRefs(withSup.compactRefs, idx, idx + targetCompact.length, hl);
          matched = true;
        }
      }
    }

    if (slicesByNode.size === 0) return html;

    // Replace each affected text node with a fragment containing plain text & <mark> elements
    for (const [nodeIdx, rawSlices] of slicesByNode.entries()) {
      const tNode = entries[nodeIdx]?.node;
      const val = tNode?.nodeValue || '';
      if (!tNode || !val || !tNode.parentNode) continue;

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
