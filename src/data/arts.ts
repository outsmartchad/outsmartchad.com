export interface ArtEntry {
  title: string;
  artist: string;
  year?: string;
  medium?: string;
  image?: string;
  note?: string;
  link?: string;
}

/**
 * Paintings, prints, and visual art I like.
 * Add entries here anytime.
 */
export const ARTS: ArtEntry[] = [];
