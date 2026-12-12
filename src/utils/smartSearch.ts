import Fuse from 'fuse.js';
import { ContentItem } from '../data';

export interface SmartSearchNote {
  documentId: string;
  content: string;
}

export interface SmartSearchMatch {
  item: ContentItem;
  score: number; // Higher = better relevance
}

/**
 * Strips Arabic harakāt/tashkeel and unifies common Arabic letter variants
 * (alif variants, alif maqṣūrah, tāʾ marbūṭah, hamzah carriers, tatweel).
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[إأآٱا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ـ/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips Latin diacritics (macrons, underdots, dot-above, etc.) and ʿayn/hamzah markers
 * while preserving clean word boundaries.
 */
export function normalizePlain(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʿʾ‘’'`´ʻʼˈˌ]/g, '')
    .replace(/[-–—_/|•·,.;:!?()[\]{}"“”«»°ﷺ]+/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Arabic definite articles (al-, as-, ash-, ar-, az-, at-, ad-, an-, ul-, us-, el-, etc.)
 * and common English glue words that should not block transliteration matching.
 */
const TRANSLIT_ARTICLES = new Set([
  'al',
  'el',
  'ul',
  'as',
  'us',
  'ash',
  'ush',
  'ar',
  'ur',
  'az',
  'uz',
  'at',
  'ut',
  'ad',
  'ud',
  'an',
  'un',
  'ath',
  'adh',
  'adh',
  'wa',
]);

const ENGLISH_STOPWORDS = new Set([
  'the',
  'of',
  'in',
  'on',
  'to',
  'for',
  'and',
  'or',
  'a',
  'an',
  'by',
  'from',
  'with',
  'is',
  'are',
  'be',
  'that',
  'this',
  'who',
  'what',
]);

/**
 * Normalizes a single Latin / transliterated Arabic word into a canonical phonetic form
 * so alternate transliterations collide cleanly:
 *   - "Ṣarīḥ" / "sareeh" / "sarih" / "saree7"   -> "sarih"
 *   - "as-Sunnah" / "sunna" / "sunah"          -> "suna"
 *   - "ʿAqīdah" / "aqeedah" / "aqida" / "aqeda" -> "akida"
 *   - "Uṣool" / "usul" / "osool"               -> "usul"
 *   - "Ḥadīth" / "hadeeth" / "hadis"           -> "hadit"
 *   - "Abū" / "aboo"                           -> "abu"
 *   - "Dāwūd" / "dawood"                       -> "dawud"
 *   - "Ibrāhīm" / "ibraheem" / "ebrahim"       -> "ibrahim"
 *   - "Kẖalq" / "khalq" / "khalk"              -> "kalk"
 *   - "Ḥusn aẓ-Ẓann" / "husn adh dhann"        -> "husn zan"
 *   - "Zakāt" / "zakah" / "zakaat"             -> "zaka"
 *   - "ibn" / "bin" / "ben" / "b"              -> "ibn"
 */
export function normalizePhoneticToken(rawToken: string): string {
  let t = normalizePlain(rawToken).replace(/\s+/g, '');
  if (!t) return '';

  // Skip Arabic script tokens (handled by normalizeArabic)
  if (/[\u0600-\u06FF]/.test(t)) {
    return normalizeArabic(t);
  }

  // Strip attached Arabic definite-article prefixes on long tokens (e.g., "assunnah" / "albukhari")
  // Only when the remaining stem is >= 4 chars to avoid mangling English words like "also", "ask", "all"
  if (
    t.length >= 6 &&
    /^(al|el|ul|as|us|ash|ar|az|at|ad|an)(?=[bcdfghjklmnpqrstvwxyz])/.test(t)
  ) {
    const stripped = t.replace(/^(ash|al|el|ul|as|us|ar|az|at|ad|an)/, '');
    if (stripped.length >= 4 && !ENGLISH_STOPWORDS.has(t)) {
      // Keep simple check: only strip if not a common English word starting with these prefixes
      const keepEnglish = /^(always|almost|already|although|another|answer|anyone|anything|around|arrive|article|artist|asking|asleep|assert|assign|assist|assume|assure|attach|attack|attain|attempt|attend|attract|address|adhere|adjust|admit|adopt|adore|advance|advice|advise|alone|along|aloud|allow|allied|assert|aspect|assent)$/;
      if (!keepEnglish.test(t)) {
        t = stripped;
      }
    }
  }

  // Common patronymic variants: ibn / bin / ben / b
  if (t === 'bin' || t === 'ben' || t === 'b' || t === 'ibn') {
    return 'ibn';
  }

  // Arabizi chat digits inside Latin words (e.g., "saree7", "3aqeedah", "5alq")
  if (/[a-z]/.test(t) && /[2356789]/.test(t)) {
    t = t
      .replace(/3/g, 'a')
      .replace(/7/g, 'h')
      .replace(/5/g, 'kh')
      .replace(/6/g, 't')
      .replace(/8/g, 'g')
      .replace(/9/g, 's')
      .replace(/2/g, '');
  }

  // Canonicalize long vowels & diphthongs
  t = t
    .replace(/ee|ie|ey|iy/g, 'i')
    .replace(/oo|ou|uw|ow/g, 'u')
    .replace(/aa+/g, 'a')
    .replace(/ii+/g, 'i')
    .replace(/uu+/g, 'u')
    .replace(/ai|ay|ei/g, 'ay')
    .replace(/au|aw/g, 'aw');

  // Initial e -> i for names like ebrahim / ehsan / eman
  if (t.length >= 4 && t.startsWith('e') && /^e(bra|man|san|hsa|sla|mam|bn)/.test(t)) {
    t = 'i' + t.slice(1);
  }
  // Initial o -> u for words like osool / omar / othman
  if (t.length >= 4 && t.startsWith('o') && /^o(sul|mar|thm|sma|bay)/.test(t)) {
    t = 'u' + t.slice(1);
  }

  // Trailing tāʾ marbūṭah: -ah / -at / -a (e.g., sunnah/sunna, zakat/zakah/zaka, aqidah/aqida, shariah/sharia)
  if (t.length >= 4) {
    t = t.replace(/(ah|at)$/, 'a');
  }

  // Arabic consonant spelling equivalences
  t = t
    .replace(/ph/g, 'f')
    .replace(/gh/g, 'g')
    .replace(/kh/g, 'k')
    .replace(/ch/g, 'sh')
    .replace(/dh|dz|zh/g, 'z')
    .replace(/th/g, 't')
    .replace(/q/g, 'k')
    .replace(/c(?=[aouklrt]|$)/g, 'k')
    .replace(/v/g, 'w')
    .replace(/dj/g, 'j');

  // Collapse repeated consonants/letters (sunnah -> suna, jannah -> jana, muwatta -> muwata, ajurri -> ajuri)
  t = t.replace(/([a-z])\1+/g, '$1');

  return t;
}

/**
 * Converts a full string into space-separated phonetic tokens, dropping standalone Arabic
 * definite articles (`al`, `as`, `ash`, `ar`, `az`, etc.) so "sareeh as sunna" and
 * "Ṣarīḥ as-Sunnah" produce the exact same token sequence `sarih suna`.
 */
export function normalizePhoneticText(text: string): string {
  if (!text) return '';
  const plain = normalizePlain(text);
  if (!plain) return '';

  const tokens = plain
    .split(/\s+/)
    .filter((tok) => tok && !TRANSLIT_ARTICLES.has(tok))
    .map(normalizePhoneticToken)
    .filter(Boolean);

  return tokens.join(' ');
}

/**
 * Extracts significant query tokens (dropping standalone articles and English glue words,
 * unless every word in the query was a stopword).
 */
export function extractQueryTokens(query: string): {
  rawPlainTokens: string[];
  phoneticTokens: string[];
  arabicTokens: string[];
} {
  const plain = normalizePlain(query);
  const allPlain = plain.split(/\s+/).filter(Boolean);

  const significantPlain = allPlain.filter(
    (tok) => !TRANSLIT_ARTICLES.has(tok) && !ENGLISH_STOPWORDS.has(tok)
  );
  const effectivePlain = significantPlain.length > 0 ? significantPlain : allPlain;

  const phoneticTokens = Array.from(
    new Set(effectivePlain.map(normalizePhoneticToken).filter(Boolean))
  );

  const arabicOnly = normalizeArabic(query)
    .split(/\s+/)
    .filter((t) => /[\u0600-\u06FF]/.test(t));

  return {
    rawPlainTokens: effectivePlain,
    phoneticTokens,
    arabicTokens: arabicOnly,
  };
}

/**
 * Curated bidirectional concept & synonym clusters tailored to Islamic scholarly texts,
 * enabling natural "similar word" discovery (e.g., "creed" -> ʿAqīdah, "heaven" -> Jannah,
 * "asceticism" -> Zuhd, "blind following" -> Taqlīd, "poetry" -> Poem / al-Ḥāʾiyyah).
 */
const SYNONYM_GROUPS: string[][] = [
  ['aqidah', 'aqeedah', 'aqida', 'creed', 'belief', 'theology', 'faith', 'iman', 'tawhid', 'tawheed', 'monotheism', 'العقيدة', 'عقيدة', 'التوحيد', 'توحيد'],
  ['sunnah', 'sunna', 'prophetic', 'tradition', 'athar', 'aathar', 'narration', 'narrations', 'salaf', 'salafi', 'hadith', 'hadeeth', 'السنة', 'سنة', 'الحديث', 'حديث', 'الاثر', 'اثار'],
  ['quran', 'quraan', 'koran', 'kalam', 'speech', 'revelation', 'uncreated', 'recitation', 'القران', 'قران'],
  ['bidah', 'bida', 'innovation', 'innovations', 'innovator', 'heresy', 'heretical', 'deviance', 'misguidance', 'jahm', 'jahmiyyah', 'البدعة', 'بدعة', 'الجهمية'],
  ['jannah', 'janna', 'paradise', 'heaven', 'gardens', 'hereafter', 'akhirah', 'afterlife', 'الجنة', 'جنة'],
  ['zuhd', 'abstinence', 'asceticism', 'renunciation', 'detachment', 'heart', 'softeners', 'raqaiq', 'piety', 'righteous', 'الزهد', 'زهد', 'الرقائق'],
  ['tongue', 'speech', 'silence', 'lisan', 'words', 'guarding', 'quiet', 'speaking', 'اللسان', 'لسان', 'الصمت'],
  ['death', 'dying', 'grave', 'mortality', 'mawt', 'afterlife', 'barzakh', 'dead', 'lived', 'الموت', 'موت'],
  ['taqlid', 'taqleed', 'blind', 'following', 'imitation', 'imitating', 'التقليد', 'تقليد'],
  ['zakat', 'zakah', 'charity', 'alms', 'sadaqah', 'spending', 'wealth', 'giving', 'الزكاة', 'زكاة'],
  ['ruyah', 'vision', 'seeing', 'looking', 'beholding', 'hereafter', 'attributes', 'names', 'الرؤية', 'الاسماء', 'الصفات'],
  ['khuff', 'khuffs', 'socks', 'leather', 'wiping', 'masah', 'wudu', 'ablution', 'feet', 'الخفين', 'المسح'],
  ['jarh', 'tadil', 'tadeel', 'criticism', 'narrator', 'rijal', 'science', 'hadith', 'الجرح', 'التعديل'],
  ['poem', 'poems', 'poetry', 'qasidah', 'verse', 'verses', 'haiyyah', 'haiyah', 'haaiyyah', 'ode', 'الحائية', 'حائية', 'قصيدة'],
  ['friday', 'jumuah', 'jumaa', 'jummah', 'khutbah', 'sermon', 'الجمعة', 'جمعة'],
  ['sorrow', 'worry', 'grief', 'sadness', 'hardship', 'penalties', 'obstacles', 'trials', 'patience', 'sabr', 'الهم', 'الحزن', 'الصبر'],
  ['image', 'images', 'picture', 'pictures', 'drawing', 'statue', 'photography', 'taswir', 'التصوير', 'المصورون'],
  ['thoughts', 'husn', 'zann', 'dhann', 'hope', 'optimism', 'mercy', 'حسن', 'الظن'],
  ['book', 'kitab', 'treatise', 'pdf', 'epistle', 'risalah', 'كتاب', 'رسالة'],
  ['explicit', 'sarih', 'sareeh', 'clear', 'plain', 'صريح'],
  ['explanation', 'sharh', 'commentary', 'lesson', 'lessons', 'series', 'lecture', 'شرح'],
  ['barbahari', 'البربهاري'],
  ['bukhari', 'البخاري'],
  ['ajurri', 'الاجري'],
  ['shariah', 'shareeah', 'sharia', 'الشريعة', 'شريعة'],
  ['haramayn', 'haramain', 'sanctuaries', 'makkah', 'madinah', 'worshipper', 'tawaf', 'الحرمين', 'الطواف'],
  ['happiness', 'misery', 'felicity', 'bliss', 'four'],
  ['habit', 'accustom', 'good', 'deeds'],
];

// Build fast lookup map from phonetic token -> set of related phonetic tokens
const PHONETIC_SYNONYM_MAP: Map<string, Set<string>> = (() => {
  const map = new Map<string, Set<string>>();
  for (const group of SYNONYM_GROUPS) {
    const phoneticGroup = group.map(normalizePhoneticToken).filter(Boolean);
    for (const token of phoneticGroup) {
      if (!map.has(token)) {
        map.set(token, new Set());
      }
      const set = map.get(token)!;
      for (const peer of phoneticGroup) {
        if (peer !== token) set.add(peer);
      }
    }
  }
  return map;
})();

/**
 * Fast bounded Damerau-Levenshtein edit distance for typo tolerance.
 * Returns maxDist + 1 early if distance exceeds maxDist.
 */
function boundedEditDistance(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }

  return dp[lenA][lenB];
}

interface IndexedDocument {
  item: ContentItem;
  plainTitle: string;
  plainMeta: string; // author, speaker, citation, category, translator, type, video titles
  plainBody: string; // summary, englishText, htmlText, noteContent
  phoneticTitle: string;
  phoneticMeta: string;
  phoneticBody: string;
  phoneticTitleTokens: string[];
  phoneticMetaTokens: string[];
  phoneticBodyTokens: string[];
  cleanArabic: string;
  rawArabic: string;
}

function getTranslatorAliases(item: ContentItem): string {
  const parts: string[] = [];
  if (item.translatorName) parts.push(item.translatorName);
  if (item.translator === 'Abu_Talhah') {
    parts.push('Abū Ṭalḥah al-ʾAfġhānī Abu Talha Afghani');
  } else if (item.translator === 'Abu_Mundhir') {
    parts.push('Abū Mundhir ar-Ruwāndī Abu Mundhir Ruwandi');
  } else if (item.translator && item.translator !== 'None') {
    parts.push(item.translator.replace(/_/g, ' '));
  }
  return parts.join(' ');
}

export class SmartSearchEngine {
  private docs: IndexedDocument[];
  private fuse: Fuse<IndexedDocument>;

  constructor(items: ContentItem[], notes: SmartSearchNote[] = []) {
    const noteMap = new Map<string, string>();
    for (const n of notes) {
      noteMap.set(n.documentId, n.content.replace(/<[^>]*>?/gm, ' '));
    }

    this.docs = items.map((item) => {
      const noteText = noteMap.get(item.id) || '';
      const htmlTextStr = item.htmlText ? item.htmlText.replace(/<[^>]*>?/gm, ' ') : '';
      const videoTitles = item.videos ? item.videos.map((v) => v.title).join(' ') : '';
      const rawArabic = item.arabicText || '';
      const cleanArabic = normalizeArabic(rawArabic);

      const metaRaw = [
        item.author || '',
        item.speaker || '',
        item.citation || '',
        item.category || '',
        item.type || '',
        item.bookName || '',
        getTranslatorAliases(item),
        videoTitles,
      ].join(' ');

      const bodyRaw = [
        item.summary || '',
        item.englishText || '',
        htmlTextStr,
        noteText,
      ].join(' ');

      const plainTitle = normalizePlain(item.title);
      const plainMeta = normalizePlain(metaRaw);
      const plainBody = normalizePlain(bodyRaw);

      const phoneticTitle = normalizePhoneticText(item.title);
      const phoneticMeta = normalizePhoneticText(metaRaw);
      const phoneticBody = normalizePhoneticText(bodyRaw);

      return {
        item,
        plainTitle,
        plainMeta,
        plainBody,
        phoneticTitle,
        phoneticMeta,
        phoneticBody,
        phoneticTitleTokens: phoneticTitle ? phoneticTitle.split(' ') : [],
        phoneticMetaTokens: phoneticMeta ? phoneticMeta.split(' ') : [],
        phoneticBodyTokens: phoneticBody ? Array.from(new Set(phoneticBody.split(' '))) : [],
        cleanArabic,
        rawArabic,
      };
    });

    this.fuse = new Fuse(this.docs, {
      keys: [
        { name: 'phoneticTitle', weight: 4 },
        { name: 'plainTitle', weight: 3.8 },
        { name: 'cleanArabic', weight: 3.5 },
        { name: 'phoneticMeta', weight: 3 },
        { name: 'plainMeta', weight: 2.8 },
        { name: 'phoneticBody', weight: 1.4 },
        { name: 'plainBody', weight: 1.2 },
      ],
      threshold: 0.36,
      ignoreLocation: true,
      minMatchCharLength: 2,
      includeScore: true,
    });
  }

  public search(rawQuery: string, limit?: number): SmartSearchMatch[] {
    const trimmed = rawQuery.trim();
    if (!trimmed) return [];

    const plainQuery = normalizePlain(trimmed);
    const phoneticQuery = normalizePhoneticText(trimmed);
    const cleanArabicQuery = normalizeArabic(trimmed);
    const hasArabic = /[\u0600-\u06FF]/.test(trimmed);

    const { rawPlainTokens, phoneticTokens, arabicTokens } = extractQueryTokens(trimmed);

    const scores = new Map<string, { item: ContentItem; score: number; matchedTokens: number }>();

    const addScore = (item: ContentItem, delta: number, matchedTokenIncrement = 0) => {
      const existing = scores.get(item.id);
      if (existing) {
        existing.score += delta;
        existing.matchedTokens += matchedTokenIncrement;
      } else {
        scores.set(item.id, { item, score: delta, matchedTokens: matchedTokenIncrement });
      }
    };

    for (const doc of this.docs) {
      // 1. Direct Arabic match (diacritic-insensitive)
      if (hasArabic && cleanArabicQuery) {
        if (doc.cleanArabic.includes(cleanArabicQuery)) {
          addScore(doc.item, 140, arabicTokens.length);
        } else if (arabicTokens.length > 0) {
          let arHits = 0;
          for (const at of arabicTokens) {
            if (doc.cleanArabic.includes(at)) arHits++;
          }
          if (arHits > 0) {
            addScore(doc.item, arHits * 45, arHits);
          }
        }
      }

      // 2. Full phrase match (plain diacritic-stripped OR phonetic transliteration)
      if (plainQuery.length >= 2) {
        if (doc.plainTitle.includes(plainQuery)) addScore(doc.item, 150);
        else if (doc.plainMeta.includes(plainQuery)) addScore(doc.item, 110);
        else if (doc.plainBody.includes(plainQuery)) addScore(doc.item, 65);
      }

      if (phoneticQuery.length >= 2) {
        if (doc.phoneticTitle.includes(phoneticQuery)) addScore(doc.item, 135);
        else if (doc.phoneticMeta.includes(phoneticQuery)) addScore(doc.item, 100);
        else if (doc.phoneticBody.includes(phoneticQuery)) addScore(doc.item, 55);
      }

      // 3. Per-token smart scoring: exact plain -> exact phonetic -> prefix -> fuzzy edit-distance -> synonym
      if (phoneticTokens.length > 0) {
        let tokenScore = 0;
        let matchedCount = 0;
        let strongMatchedCount = 0;

        for (let i = 0; i < phoneticTokens.length; i++) {
          const pTok = phoneticTokens[i];
          const rawTok = rawPlainTokens[i] || pTok;
          if (pTok.length < 2) continue;

          let bestForToken = 0;
          let isStrong = false;

          // A. Exact phonetic token or prefix match in Title
          for (const t of doc.phoneticTitleTokens) {
            if (t === pTok) {
              bestForToken = Math.max(bestForToken, 58);
              isStrong = true;
              break;
            } else if (t.startsWith(pTok) && pTok.length >= 3) {
              bestForToken = Math.max(bestForToken, 46);
              isStrong = true;
            } else if (pTok.length >= 4 && t.includes(pTok)) {
              bestForToken = Math.max(bestForToken, 36);
              isStrong = true;
            }
          }

          // B. Exact phonetic token or prefix match in Meta (author, speaker, citation, translator, category)
          if (bestForToken < 44) {
            for (const t of doc.phoneticMetaTokens) {
              if (t === pTok) {
                bestForToken = Math.max(bestForToken, 44);
                isStrong = true;
                break;
              } else if (t.startsWith(pTok) && pTok.length >= 3) {
                bestForToken = Math.max(bestForToken, 34);
                isStrong = true;
              }
            }
          }

          // C. Exact phonetic token match in Body (summary, englishText, html, notes)
          if (bestForToken < 24) {
            for (const t of doc.phoneticBodyTokens) {
              if (t === pTok) {
                bestForToken = Math.max(bestForToken, 24);
                isStrong = true;
                break;
              } else if (t.startsWith(pTok) && pTok.length >= 4) {
                bestForToken = Math.max(bestForToken, 18);
                isStrong = true;
              }
            }
          }

          // D. Raw plain substring check (catches cases where phonetic folding stripped something)
          if (bestForToken < 20 && rawTok.length >= 3) {
            if (doc.plainTitle.includes(rawTok)) {
              bestForToken = Math.max(bestForToken, 42);
              isStrong = true;
            } else if (doc.plainMeta.includes(rawTok)) {
              bestForToken = Math.max(bestForToken, 30);
              isStrong = true;
            } else if (doc.plainBody.includes(rawTok)) {
              bestForToken = Math.max(bestForToken, 16);
              isStrong = true;
            }
          }

          // E. Typo-tolerant Damerau-Levenshtein fuzzy match on Title & Meta tokens
          if (bestForToken < 28 && pTok.length >= 4) {
            const maxDist = pTok.length >= 7 ? 2 : 1;
            for (const t of doc.phoneticTitleTokens) {
              if (t.length < 3) continue;
              const d = boundedEditDistance(pTok, t, maxDist);
              if (d <= maxDist) {
                bestForToken = Math.max(bestForToken, d === 1 ? 38 : 28);
                isStrong = true;
                break;
              }
            }
            if (bestForToken < 28) {
              for (const t of doc.phoneticMetaTokens) {
                if (t.length < 3) continue;
                const d = boundedEditDistance(pTok, t, maxDist);
                if (d <= maxDist) {
                  bestForToken = Math.max(bestForToken, d === 1 ? 30 : 22);
                  isStrong = true;
                  break;
                }
              }
            }
            if (bestForToken < 18 && pTok.length >= 5) {
              for (const t of doc.phoneticBodyTokens) {
                if (t.length < 4) continue;
                const d = boundedEditDistance(pTok, t, 1);
                if (d <= 1) {
                  bestForToken = Math.max(bestForToken, 16);
                  isStrong = true;
                  break;
                }
              }
            }
          }

          // F. Domain synonym / concept expansion match (e.g., "creed" -> aqidah, "heaven" -> jannah, "صريح" -> sarih)
          if (bestForToken < 22) {
            const synonyms = PHONETIC_SYNONYM_MAP.get(pTok);
            const isArabicTok = /[\u0600-\u06FF]/.test(pTok);
            if (synonyms) {
              for (const syn of synonyms) {
                if (doc.phoneticTitleTokens.includes(syn)) {
                  bestForToken = Math.max(bestForToken, isArabicTok ? 50 : 26);
                  if (isArabicTok) isStrong = true;
                  break;
                } else if (doc.phoneticMetaTokens.includes(syn)) {
                  bestForToken = Math.max(bestForToken, isArabicTok ? 36 : 22);
                } else if (doc.phoneticBodyTokens.includes(syn)) {
                  bestForToken = Math.max(bestForToken, 13);
                }
              }
            }
          }

          if (bestForToken > 0) {
            tokenScore += bestForToken;
            matchedCount++;
            if (isStrong) strongMatchedCount++;
          }
        }

        if (matchedCount > 0) {
          // Reward matching ALL query tokens together strongly (crucial for multi-word queries like "sareeh as sunna")
          const coverageRatio = matchedCount / phoneticTokens.length;
          const allMatchedBonus =
            phoneticTokens.length > 1 && matchedCount === phoneticTokens.length ? 45 : 0;
          const strongAllBonus =
            phoneticTokens.length > 1 && strongMatchedCount === phoneticTokens.length ? 30 : 0;

          addScore(
            doc.item,
            Math.round(tokenScore * (0.55 + 0.45 * coverageRatio)) + allMatchedBonus + strongAllBonus,
            matchedCount
          );
        }
      }
    }

    // 4. Fuse.js broad fuzzy fallback (helps catch unusual typos or multi-word partials)
    if (scores.size < 6) {
      const fuseQuery = hasArabic ? cleanArabicQuery : phoneticQuery || plainQuery;
      if (fuseQuery.length >= 2) {
        const fuseHits = this.fuse.search(fuseQuery);
        for (const hit of fuseHits.slice(0, 12)) {
          const fuseScore = hit.score ?? 0.5;
          if (fuseScore <= 0.36) {
            addScore(hit.item.item, Math.round((1 - fuseScore) * 32));
          }
        }
      }
    }

    // Sort by descending relevance score, then newest date
    const ranked = Array.from(scores.values())
      .filter((entry) => entry.score >= 13)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const dateDiff =
          new Date(b.item.dateAdded || 0).getTime() - new Date(a.item.dateAdded || 0).getTime();
        if (dateDiff !== 0) return dateDiff;
        return Number(b.item.id) - Number(a.item.id);
      })
      .map((entry) => ({ item: entry.item, score: entry.score }));

    return typeof limit === 'number' ? ranked.slice(0, limit) : ranked;
  }
}
