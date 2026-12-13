import { ContentItem, ContentType, MOCK_DATA } from '../data';

export const PUBLICATION_ROUTE_PREFIXES = [
  'quote',
  'article',
  'poem',
  'treatise',
  'video',
  'audio',
  'publication',
  'viewer',
] as const;

export function getItemRoutePrefix(type: ContentType): string {
  switch (type) {
    case 'quote':
      return 'quote';
    case 'article':
      return 'article';
    case 'poem':
      return 'poem';
    case 'pdf':
    case 'short treatise':
      return 'treatise';
    case 'video':
      return 'video';
    case 'audio':
      return 'audio';
    default:
      return 'publication';
  }
}

export function slugifyTitle(raw: string): string {
  const cleaned = (raw || '')
    .replace(/\*+/g, '')
    // Remove apostrophes, Arabic ayn/hamza transliteration marks so words stay intact
    .replace(/[\u02BF\u02BE\u02BC\u02BB\u2018\u2019'`]/g, '')
    // Replace common separators/dashes with spaces before hyphenating
    .replace(/[—–_/\\|:;]+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0111\u0110]/g, 'd')
    .replace(/[\u0142\u0141]/g, 'l')
    .replace(/\u0153/gi, 'oe')
    .replace(/\u00E6/gi, 'ae')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  if (cleaned.length <= 76) return cleaned;

  const sliced = cleaned.slice(0, 76);
  const lastDash = sliced.lastIndexOf('-');
  return lastDash >= 32 ? sliced.slice(0, lastDash) : sliced.replace(/-+$/, '');
}

const idToSlug = new Map<string, string>();
const idToItem = new Map<string, ContentItem>();
const slugToItem = new Map<string, ContentItem>();

for (const item of MOCK_DATA) {
  idToItem.set(item.id, item);

  const base = slugifyTitle(item.title) || `publication-${item.id}`;
  let uniqueSlug = base;
  if (slugToItem.has(uniqueSlug)) {
    uniqueSlug = `${base}-${item.id}`;
  }
  let suffix = 2;
  while (slugToItem.has(uniqueSlug)) {
    uniqueSlug = `${base}-${suffix++}`;
  }

  idToSlug.set(item.id, uniqueSlug);
  slugToItem.set(uniqueSlug, item);
}

export function getItemSlug(item: ContentItem): string {
  return idToSlug.get(item.id) || slugifyTitle(item.title) || item.id;
}

export function getItemPath(item: ContentItem): string {
  return `/${getItemRoutePrefix(item.type)}/${getItemSlug(item)}`;
}

export function getItemPathById(id: string): string {
  const item = idToItem.get(id);
  return item ? getItemPath(item) : `/viewer/${id}`;
}

export function findItemBySlugOrId(rawParam: string | undefined): ContentItem | undefined {
  if (!rawParam) return undefined;
  let decoded = rawParam;
  try {
    decoded = decodeURIComponent(rawParam);
  } catch {
    decoded = rawParam;
  }

  const trimmed = decoded.trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed) return undefined;

  const byId = idToItem.get(trimmed);
  if (byId) return byId;

  const lower = trimmed.toLowerCase();
  const bySlug = slugToItem.get(lower);
  if (bySlug) return bySlug;

  const normalized = slugifyTitle(trimmed);
  if (normalized) {
    const byNormalized = slugToItem.get(normalized);
    if (byNormalized) return byNormalized;
  }

  return undefined;
}

export function findItemByPathname(pathname: string): ContentItem | undefined {
  const match = pathname.match(
    /^\/(quote|article|poem|treatise|video|audio|publication|viewer)\/([^/?#]+)\/?$/i
  );
  if (!match) return undefined;
  return findItemBySlugOrId(match[2]);
}

export function isPublicationPathname(pathname: string): boolean {
  return /^\/(quote|article|poem|treatise|video|audio|publication|viewer)(\/|$)/i.test(pathname);
}
