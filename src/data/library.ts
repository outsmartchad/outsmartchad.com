export type ShelfKind = 'Paintings & Plates' | 'Books' | 'Papers & Texts';

export interface LibraryEntry {
  title: string;
  author: string;
  year: string;
  kind: ShelfKind;
  note: string;
  link?: string;
}

export const SHELF_KINDS: ShelfKind[] = ['Books', 'Paintings & Plates', 'Papers & Texts'];

/**
 * Commonplace Library — add books, plates, or papers here anytime.
 */
export const LIBRARY: LibraryEntry[] = [];
