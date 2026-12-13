export interface ArticleScriptureBlock {
  type: 'scripture';
  arabic: string;
  translation: string;
}

export interface ArticleParagraphBlock {
  type: 'paragraph';
  text: string;
}

export interface ArticleSubheadingBlock {
  type: 'subheading';
  text: string;
}

export interface ArticleQuoteBlock {
  type: 'quote';
  paragraphs: string[];
}

export interface ArticleListQuote {
  intro?: string;
  text: string;
}

export interface ArticleListItem {
  text: string;
  subItems?: string[];
  orderedSubItems?: Array<{ number: number; text: string }>;
  quotes?: ArticleListQuote[];
  scripture?: { arabic: string; translation: string };
  paragraphs?: string[];
}

export interface ArticleListBlock {
  type: 'list';
  items: ArticleListItem[];
}

export interface ArticleOrderedListItem {
  number: number;
  title?: string;
  text?: string;
  subItems?: string[];
  scripture?: { arabic: string; translation: string };
  paragraphs?: string[];
}

export interface ArticleOrderedListBlock {
  type: 'ordered-list';
  items: ArticleOrderedListItem[];
}

export interface ArticleNarrationItem {
  number: number;
  heading: string;
  intro: string;
  quote: string;
  commentary: string;
}

export interface ArticleOrderedNarrationsBlock {
  type: 'ordered-narrations';
  items: ArticleNarrationItem[];
}

export interface ArticleTableBlock {
  type: 'table';
  headers: [string, string];
  rows: Array<[string, string]>;
}

export interface ArticleWideTableBlock {
  type: 'wide-table';
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleCalloutBlock {
  type: 'callout';
  variant: 'takhrij' | 'caution';
  title: string;
  blocks: ArticleBlock[];
}

export type ArticleBlock =
  | ArticleParagraphBlock
  | ArticleSubheadingBlock
  | ArticleScriptureBlock
  | ArticleQuoteBlock
  | ArticleListBlock
  | ArticleOrderedListBlock
  | ArticleOrderedNarrationsBlock
  | ArticleTableBlock
  | ArticleWideTableBlock
  | ArticleCalloutBlock;

export interface ArticleSubchapter {
  id: string;
  number: string;
  title: string;
  blocks: ArticleBlock[];
}

export interface ArticleChapter {
  id: string;
  roman: string;
  title: string;
  subchapters: ArticleSubchapter[];
}

export interface ArticleSection {
  id: string;
  roman: string;
  title: string;
  subtitle?: string;
  blocks: ArticleBlock[];
}

export interface ArticleEndnote {
  number: number;
  text: string;
}

export interface StructuredArticle {
  basmalah?: string;
  title: string;
  author: string;
  publicationDate: string;
  colophonDate: string;
  introParagraphs: string[];
  introTable?: ArticleWideTableBlock;
  sectionsLabel?: string;
  sectionsSublabel?: string;
  chapters?: ArticleChapter[];
  sections?: ArticleSection[];
  conclusionHeading?: string;
  conclusionParagraphs: string[];
  endnotes?: ArticleEndnote[];
}
