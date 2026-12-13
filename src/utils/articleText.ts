import { StructuredArticle, ArticleBlock } from '../types/article';

function stripInlineFormatting(text: string): string {
  return text.replace(/\*+/g, '');
}

function extractBlockPlainText(block: ArticleBlock): string {
  switch (block.type) {
    case 'paragraph':
    case 'subheading':
      return stripInlineFormatting(block.text);
    case 'scripture':
      return `${block.arabic}\n${stripInlineFormatting(block.translation)}`;
    case 'quote':
      return block.paragraphs.map(stripInlineFormatting).join('\n');
    case 'list':
      return block.items
        .map((item) => {
          const parts = [stripInlineFormatting(item.text)];
          if (item.subItems) {
            parts.push(...item.subItems.map(stripInlineFormatting));
          }
          if (item.orderedSubItems) {
            parts.push(
              ...item.orderedSubItems.map((s) => `${s.number}. ${stripInlineFormatting(s.text)}`)
            );
          }
          if (item.scripture) {
            parts.push(item.scripture.arabic, stripInlineFormatting(item.scripture.translation));
          }
          if (item.paragraphs) {
            parts.push(...item.paragraphs.map(stripInlineFormatting));
          }
          if (item.quotes) {
            parts.push(
              ...item.quotes.map((q) =>
                [q.intro ? stripInlineFormatting(q.intro) : '', stripInlineFormatting(q.text)]
                  .filter(Boolean)
                  .join(' ')
              )
            );
          }
          return parts.join(' ');
        })
        .join('\n');
    case 'ordered-list':
      return block.items
        .map((item) => {
          const parts: string[] = [];
          if (item.title) parts.push(`${item.number}. ${stripInlineFormatting(item.title)}`);
          if (item.text) parts.push(stripInlineFormatting(item.text));
          if (item.scripture) {
            parts.push(item.scripture.arabic, stripInlineFormatting(item.scripture.translation));
          }
          if (item.subItems) {
            parts.push(...item.subItems.map(stripInlineFormatting));
          }
          if (item.paragraphs) {
            parts.push(...item.paragraphs.map(stripInlineFormatting));
          }
          return parts.join(' ');
        })
        .join('\n');
    case 'ordered-narrations':
      return block.items
        .map((item) =>
          [
            `${item.number}. ${stripInlineFormatting(item.heading)}`,
            stripInlineFormatting(item.intro),
            stripInlineFormatting(item.quote),
            stripInlineFormatting(item.commentary),
          ].join(' ')
        )
        .join('\n');
    case 'table':
      return [
        block.headers.map(stripInlineFormatting).join(' | '),
        ...block.rows.map((row) => row.map(stripInlineFormatting).join(' | ')),
      ].join('\n');
    case 'wide-table':
      return [
        block.title ? stripInlineFormatting(block.title) : '',
        block.headers.map(stripInlineFormatting).join(' | '),
        ...block.rows.map((row) => row.map(stripInlineFormatting).join(' | ')),
      ]
        .filter(Boolean)
        .join('\n');
    case 'callout':
      return [
        stripInlineFormatting(block.title),
        ...block.blocks.map(extractBlockPlainText),
      ].join('\n');
  }
}

export function extractStructuredArticlePlainText(article: StructuredArticle): string {
  const parts: string[] = [];

  if (article.basmalah) {
    parts.push(article.basmalah);
  }

  parts.push(...article.introParagraphs.map(stripInlineFormatting));

  if (article.introTable) {
    parts.push(extractBlockPlainText(article.introTable));
  }

  if (article.chapters) {
    parts.push(
      ...article.chapters.flatMap((ch) => [
        `${ch.roman}: ${stripInlineFormatting(ch.title)}`,
        ...ch.subchapters.flatMap((sub) => [
          `${sub.number} ${stripInlineFormatting(sub.title)}`,
          ...sub.blocks.map(extractBlockPlainText),
        ]),
      ])
    );
  }

  if (article.sections) {
    parts.push(
      ...article.sections.flatMap((sec) => [
        `${sec.roman}. ${stripInlineFormatting(sec.title)}`,
        ...sec.blocks.map(extractBlockPlainText),
      ])
    );
  }

  parts.push(...article.conclusionParagraphs.map(stripInlineFormatting));

  if (article.endnotes) {
    parts.push(...article.endnotes.map((n) => `${n.number}. ${stripInlineFormatting(n.text)}`));
  }

  return parts.join('\n\n');
}
