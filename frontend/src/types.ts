export interface FlipbookImage {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FlipbookPage {
  id: string;
  type: 'cover' | 'page' | 'back-cover';
  backgroundColor: string;
  images: FlipbookImage[];
  title?: string;
}

export interface Flipbook {
  id: string;
  title: string;
  pages: FlipbookPage[];
}

export const PAGE_WIDTH = 1024;
export const PAGE_HEIGHT = 1366;
