export interface ArticleScriptureBlock {
  type: 'scripture';
  arabic: string;
  translation: string;
}

export interface ArticleParagraphBlock {
  type: 'paragraph';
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
  quotes?: ArticleListQuote[];
}

export interface ArticleListBlock {
  type: 'list';
  items: ArticleListItem[];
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

export type ArticleBlock =
  | ArticleParagraphBlock
  | ArticleScriptureBlock
  | ArticleQuoteBlock
  | ArticleListBlock
  | ArticleOrderedNarrationsBlock
  | ArticleTableBlock;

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

export interface ArticleEndnote {
  number: number;
  text: string;
}

export interface StructuredArticle {
  title: string;
  author: string;
  publicationDate: string;
  colophonDate: string;
  introParagraphs: string[];
  chapters: ArticleChapter[];
  conclusionParagraphs: string[];
  endnotes: ArticleEndnote[];
}
