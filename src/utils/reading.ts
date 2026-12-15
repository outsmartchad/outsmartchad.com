const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export function parseExactDate(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
}

/** e.g. "Dec 14, 2026" — immune to local timezone shifts. */
export function formatDateMedium(dateStr: string): string {
  const { year, month, day } = parseExactDate(dateStr);
  return `${MONTHS_SHORT[month - 1]} ${day}, ${year}`;
}

/** e.g. "December 14, 2026" */
export function formatDateLong(dateStr: string): string {
  const { year, month, day } = parseExactDate(dateStr);
  return `${MONTHS_LONG[month - 1]} ${day}, ${year}`;
}

/** e.g. "Dec 14" (used inside year-grouped archive like msuiche.com) */
export function formatDateShort(dateStr: string): string {
  const { month, day } = parseExactDate(dateStr);
  return `${MONTHS_SHORT[month - 1]} ${String(day).padStart(2, '0')}`;
}

/** Exact UTC noon Date object for RSS feeds. */
export function toRssDate(dateStr: string): Date {
  const { year, month, day } = parseExactDate(dateStr);
  return new Date(Date.UTC(year, month - 1, day, 4, 0, 0)); // 12:00 HKT
}

export function estimateReadingMinutes(markdown: string, includeNotes = false): number {
  // The article list quotes the short journal. The model guide shows the full reading time.
  const body = includeNotes ? markdown : markdown.replace(/<details class="od-notes"[^>]*>[\s\S]*?<\/details>/g, ' ');
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>\n]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[#>*_\-\[\]()]/g, ' ');
  const latinWords = (cleaned.match(/[A-Za-z0-9']+/g) ?? []).length;
  const cjkChars = (cleaned.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const minutes = Math.ceil(latinWords / 220 + cjkChars / 420);
  return Math.max(1, minutes);
}

export function slugifyTag(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
