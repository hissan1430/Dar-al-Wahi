import { useState, useCallback, useMemo } from 'react';
import { GlossaryTerm, GlossaryCategory } from '../types/glossary';
import { DEFAULT_GLOSSARY_TERMS } from '../data/glossary';
import {
  normalizePlain,
  normalizePhoneticText,
  normalizeArabic,
  extractQueryTokens,
} from '../utils/smartSearch';

const GLOSSARY_STORAGE_KEY = 'dar_al_wahi_glossary_v3';
const LEGACY_STORAGE_KEYS = ['dar_al_wahi_glossary_v2', 'dar_al_wahi_glossary_v1'];

/**
 * Computes a classical-lexicon sort key that ignores leading Arabic definite articles
 * (al-, an-, ar-, as-, ash-, at-, ad-, adh-, az-, ath-) as well as ʿayn/hamzah and diacritics.
 * Example: "Al-Jarḥ wat-Taʿdīl" -> "jarh wat tadil", "ʿAqīdah" -> "aqidah", "Asbāb an-Nuzūl" -> "asbab an nuzul".
 */
export function getGlossarySortKey(term: string): string {
  const strippedDiacritics = term
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʿʾ‘’'`´ʻʼ]/g, '')
    .toLowerCase()
    .trim();

  const withoutArticle = strippedDiacritics
    .replace(/^(?:al|an|ar|as|ash|at|ath|ad|adh|az)-\s*/i, '')
    .trim();

  return withoutArticle || strippedDiacritics;
}

/**
 * Returns the uppercase A–Z index letter for a glossary headword.
 */
export function getGlossaryInitialLetter(term: string): string {
  const key = getGlossarySortKey(term);
  const match = key.match(/[a-z]/i);
  return match ? match[0].toUpperCase() : '#';
}

function loadInitialGlossaryTerms(): GlossaryTerm[] {
  try {
    const storedV3 = localStorage.getItem(GLOSSARY_STORAGE_KEY);
    if (storedV3) {
      const parsed: GlossaryTerm[] = JSON.parse(storedV3);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const existingIds = new Set(parsed.map((t) => t.id));
        const missingDefaults = DEFAULT_GLOSSARY_TERMS.filter(
          (def) => !existingIds.has(def.id)
        );
        if (missingDefaults.length > 0) {
          const merged = [...parsed, ...missingDefaults];
          localStorage.setItem(GLOSSARY_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
        return parsed;
      }
    }

    // Migrate any user-created custom terms from legacy storage onto the fresh v3 lexicon
    const customFromLegacy: GlossaryTerm[] = [];
    const seenCustomIds = new Set<string>();
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const rawLegacy = localStorage.getItem(legacyKey);
      if (!rawLegacy) continue;
      const parsedLegacy: GlossaryTerm[] = JSON.parse(rawLegacy);
      if (!Array.isArray(parsedLegacy)) continue;
      for (const item of parsedLegacy) {
        if (item.isCustom && !seenCustomIds.has(item.id)) {
          seenCustomIds.add(item.id);
          customFromLegacy.push(item);
        }
      }
    }

    const freshList =
      customFromLegacy.length > 0
        ? [...customFromLegacy, ...DEFAULT_GLOSSARY_TERMS]
        : DEFAULT_GLOSSARY_TERMS;

    localStorage.setItem(GLOSSARY_STORAGE_KEY, JSON.stringify(freshList));
    return freshList;
  } catch (e) {
    console.error('Error loading glossary from localStorage:', e);
    return DEFAULT_GLOSSARY_TERMS;
  }
}

interface IndexedGlossaryTerm {
  term: GlossaryTerm;
  sortKey: string;
  letter: string;
  plainHead: string;
  phoneticHead: string;
  plainAliases: string;
  phoneticAliases: string;
  plainBody: string;
  phoneticBody: string;
  cleanArabic: string;
}

export function useGlossary() {
  const [terms, setTerms] = useState<GlossaryTerm[]>(loadInitialGlossaryTerms);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GlossaryCategory | 'All'>('All');
  const [selectedLetter, setSelectedLetter] = useState<string>('All');

  const saveTerms = useCallback((updated: GlossaryTerm[]) => {
    setTerms(updated);
    try {
      localStorage.setItem(GLOSSARY_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save glossary terms:', e);
    }
  }, []);

  const addTerm = useCallback(
    (newTerm: Omit<GlossaryTerm, 'id' | 'isCustom'>) => {
      const slug = normalizePlain(newTerm.term).replace(/\s+/g, '-') || 'term';
      const id = `${slug}-${Date.now()}`;
      const termWithId: GlossaryTerm = {
        ...newTerm,
        id,
        isCustom: true,
        aliases:
          newTerm.aliases && newTerm.aliases.length > 0
            ? newTerm.aliases.filter(Boolean)
            : [newTerm.term.toLowerCase()],
      };
      saveTerms([termWithId, ...terms]);
      return termWithId;
    },
    [terms, saveTerms]
  );

  const updateTerm = useCallback(
    (id: string, updatedFields: Partial<GlossaryTerm>) => {
      const updated = terms.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
      saveTerms(updated);
    },
    [terms, saveTerms]
  );

  const deleteTerm = useCallback(
    (id: string) => {
      const updated = terms.filter((t) => t.id !== id);
      saveTerms(updated);
    },
    [terms, saveTerms]
  );

  const resetToDefaults = useCallback(() => {
    saveTerms(DEFAULT_GLOSSARY_TERMS);
  }, [saveTerms]);

  const termsById = useMemo(() => {
    const map = new Map<string, GlossaryTerm>();
    for (const item of terms) {
      map.set(item.id, item);
    }
    return map;
  }, [terms]);

  const lookupMap = useMemo(() => {
    const map = new Map<string, GlossaryTerm>();
    for (const item of terms) {
      map.set(item.term.toLowerCase(), item);
      if (item.aliases) {
        for (const alias of item.aliases) {
          map.set(alias.toLowerCase().trim(), item);
        }
      }
    }
    return map;
  }, [terms]);

  const findTerm = useCallback(
    (wordOrPhrase: string): GlossaryTerm | undefined => {
      const cleaned = wordOrPhrase.toLowerCase().trim();
      return lookupMap.get(cleaned);
    },
    [lookupMap]
  );

  const indexedTerms = useMemo<IndexedGlossaryTerm[]>(() => {
    return terms
      .map((item) => {
        const headRaw = [item.term, item.transliteration || '', item.linguisticRoot || ''].join(' ');
        const aliasesRaw = (item.aliases || []).join(' ');
        const bodyRaw = [
          item.definition,
          item.quote || '',
          item.quoteAttribution || '',
          item.context || '',
          item.source || '',
          item.category,
        ].join(' ');
        const arabicRaw = [item.arabic || '', item.linguisticRoot || ''].join(' ');

        return {
          term: item,
          sortKey: getGlossarySortKey(item.term),
          letter: getGlossaryInitialLetter(item.term),
          plainHead: normalizePlain(headRaw),
          phoneticHead: normalizePhoneticText(headRaw),
          plainAliases: normalizePlain(aliasesRaw),
          phoneticAliases: normalizePhoneticText(aliasesRaw),
          plainBody: normalizePlain(bodyRaw),
          phoneticBody: normalizePhoneticText(bodyRaw),
          cleanArabic: normalizeArabic(arabicRaw),
        };
      })
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [terms]);

  // Search-filtered entries (before category and letter filter) so discipline counts stay live
  const searchMatchedEntries = useMemo<IndexedGlossaryTerm[]>(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return indexedTerms;

    const plainQ = normalizePlain(trimmed);
    const phoneticQ = normalizePhoneticText(trimmed);
    const arabicQ = normalizeArabic(trimmed);
    const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
    const { rawPlainTokens, phoneticTokens, arabicTokens } = extractQueryTokens(trimmed);

    const scored: { entry: IndexedGlossaryTerm; score: number }[] = [];

    for (const entry of indexedTerms) {
      let score = 0;

      if (hasArabic && arabicQ) {
        if (entry.cleanArabic.includes(arabicQ)) {
          score += 140;
        } else if (arabicTokens.length > 0) {
          const hits = arabicTokens.filter((at) => entry.cleanArabic.includes(at)).length;
          if (hits > 0) score += hits * 45;
        }
      }

      if (plainQ.length >= 2) {
        if (entry.plainHead === plainQ) score += 200;
        else if (entry.plainHead.startsWith(plainQ)) score += 150;
        else if (entry.plainHead.includes(plainQ)) score += 120;
        else if (entry.plainAliases.includes(plainQ)) score += 110;
        else if (entry.plainBody.includes(plainQ)) score += 45;
      }

      if (phoneticQ.length >= 2) {
        if (entry.phoneticHead === phoneticQ) score += 180;
        else if (entry.phoneticHead.includes(phoneticQ)) score += 115;
        else if (entry.phoneticAliases.includes(phoneticQ)) score += 105;
        else if (entry.phoneticBody.includes(phoneticQ)) score += 38;
      }

      if (phoneticTokens.length > 0 && score < 120) {
        let matchedTokens = 0;
        let tokScore = 0;
        for (let i = 0; i < phoneticTokens.length; i++) {
          const pt = phoneticTokens[i];
          const rt = rawPlainTokens[i] || pt;
          if (pt.length < 2) continue;

          if (entry.phoneticHead.includes(pt) || entry.plainHead.includes(rt)) {
            tokScore += 42;
            matchedTokens++;
          } else if (entry.phoneticAliases.includes(pt) || entry.plainAliases.includes(rt)) {
            tokScore += 36;
            matchedTokens++;
          } else if (entry.phoneticBody.includes(pt) || entry.plainBody.includes(rt)) {
            tokScore += 18;
            matchedTokens++;
          }
        }

        if (matchedTokens > 0) {
          const allBonus =
            phoneticTokens.length > 1 && matchedTokens === phoneticTokens.length ? 30 : 0;
          score += tokScore + allBonus;
        }
      }

      if (score > 0) {
        scored.push({ entry, score });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.entry.sortKey.localeCompare(b.entry.sortKey);
    });

    return scored.map((s) => s.entry);
  }, [indexedTerms, searchQuery]);

  // Counts per discipline (reflects active search query when searching)
  const categoryCounts = useMemo<Record<GlossaryCategory | 'All', number>>(() => {
    const counts: Record<GlossaryCategory | 'All', number> = {
      All: searchMatchedEntries.length,
      'ʿAqīdah': 0,
      'Ḥadīth': 0,
      'Sects & Groups': 0,
      Manhaj: 0,
      'Uṣūl': 0,
      Fiqh: 0,
      'Tafsīr': 0,
      'Heart-Softeners': 0,
      General: 0,
    };
    for (const entry of searchMatchedEntries) {
      counts[entry.term.category] = (counts[entry.term.category] || 0) + 1;
    }
    return counts;
  }, [searchMatchedEntries]);

  // Terms after search + category (before letter filter) so A-Z jump strip shows available letters
  const categoryFilteredEntries = useMemo(() => {
    if (selectedCategory === 'All') return searchMatchedEntries;
    return searchMatchedEntries.filter((e) => e.term.category === selectedCategory);
  }, [searchMatchedEntries, selectedCategory]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const e of categoryFilteredEntries) {
      set.add(e.letter);
    }
    return set;
  }, [categoryFilteredEntries]);

  const filteredTerms = useMemo(() => {
    if (selectedLetter === 'All') {
      return categoryFilteredEntries.map((e) => e.term);
    }
    return categoryFilteredEntries
      .filter((e) => e.letter === selectedLetter)
      .map((e) => e.term);
  }, [categoryFilteredEntries, selectedLetter]);

  return {
    terms,
    termsById,
    filteredTerms,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedLetter,
    setSelectedLetter,
    categoryCounts,
    availableLetters,
    findTerm,
    addTerm,
    updateTerm,
    deleteTerm,
    resetToDefaults,
    totalCount: terms.length,
  };
}
