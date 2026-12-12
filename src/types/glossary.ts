export type GlossaryCategory =
  | 'ʿAqīdah'
  | 'Ḥadīth'
  | 'Sects & Groups'
  | 'Manhaj'
  | 'Uṣūl'
  | 'Fiqh'
  | 'Tafsīr'
  | 'Heart-Softeners'
  | 'General';

export interface GlossaryTerm {
  id: string;
  term: string;
  arabic?: string;
  transliteration?: string;
  linguisticRoot?: string; // e.g., "ع-ط-ل — to empty, leave vacant"
  category: GlossaryCategory;
  definition: string;
  context?: string; // Classical quote or concise explanation of usage among the Salaf
  quote?: string; // Verbatim classical quote (displayed in scholarly blockquote)
  quoteAttribution?: string; // Speaker & death date, e.g. "Imām Mālik ibn Anas (d. 179H)"
  aliases?: string[]; // Alternative spellings or variations for search & inline annotation
  relatedTerms?: string[]; // IDs of related glossary terms for cross-referencing
  source?: string; // Exact classical reference (book, author, volume/page or ḥadīth no.)
  isCustom?: boolean; // Set to true if added by user
}
