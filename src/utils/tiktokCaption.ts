import { toCurlyQuotes } from './typography';

export interface TikTokCaptionInput {
  hook?: string;
  speaker: string;
  speakerTitle?: string;
  englishText: string;
  arabicText?: string;
  source?: string;
  note?: string;
  includeArabic?: boolean;
}

export function buildTikTokCaption(input: TikTokCaptionInput): string {
  const lines: string[] = [];

  const cleanHook = input.hook?.trim();
  if (cleanHook) {
    lines.push(cleanHook);
    lines.push('');
  }

  const trimmedEnglish = toCurlyQuotes(input.englishText.trim());
  if (trimmedEnglish) {
    const excerpt =
      trimmedEnglish.length > 900
        ? `${trimmedEnglish.slice(0, 897).trimEnd()}…`
        : trimmedEnglish;
    lines.push(`“${excerpt}”`);
  }

  const cleanSpeaker = input.speaker.trim();
  const cleanTitle = input.speakerTitle?.trim();
  if (cleanSpeaker) {
    const speakerLine =
      cleanTitle && !/^recorded by\b/i.test(cleanTitle)
        ? `— ${cleanSpeaker} (${cleanTitle})`
        : `— ${cleanSpeaker}`;
    lines.push(speakerLine);
  }

  if (input.includeArabic && input.arabicText?.trim()) {
    lines.push('');
    lines.push(input.arabicText.trim());
  }

  if (input.source?.trim()) {
    lines.push('');
    lines.push(`Source: ${input.source.trim()}`);
  }

  if (input.note?.trim()) {
    lines.push(`Note: ${input.note.trim()}`);
  }

  lines.push('');
  lines.push('Dār al-Waḥī · daralwahi.org');
  lines.push('#daralwahi #salaf #athar #sunnah #aqidah #islamicquotes');

  return lines.join('\n');
}
