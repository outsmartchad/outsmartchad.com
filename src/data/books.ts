export interface BookEntry {
  title: string;
  author: string;
  year?: string;
  note?: string;
  link?: string;
}

/**
 * Books I have read and want to remember.
 * Add entries here anytime.
 */
export const BOOKS: BookEntry[] = [];
