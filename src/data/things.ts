export interface CurioItem {
  name: string;
  tag: string;
  body: string;
}

export interface LifeChapter {
  num: string;
  title: string;
  zh: string;
  items: CurioItem[];
}

/**
 * Life & Curiosities — add hobbies, rituals, or notes here anytime.
 */
export const LIFE_CHAPTERS: LifeChapter[] = [];
