import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Flipbook, FlipbookPage, FlipbookImage } from './types';
import { PAGE_WIDTH, PAGE_HEIGHT } from './types';

interface FlipbookStore {
  flipbook: Flipbook;
  currentPageIndex: number;
  selectedImageId: string | null;
  mode: 'creator' | 'viewer';

  setTitle: (title: string) => void;

  addPage: () => void;
  deletePage: (pageId: string) => void;
  setCurrentPage: (index: number) => void;
  setPageColor: (pageId: string, color: string) => void;
  setPageTitle: (pageId: string, title: string) => void;

  addImage: (src: string) => void;
  updateImage: (imageId: string, updates: Partial<FlipbookImage>) => void;
  deleteImage: (imageId: string) => void;
  selectImage: (imageId: string | null) => void;

  viewerBgColor: string;
  setViewerBgColor: (color: string) => void;

  setMode: (mode: 'creator' | 'viewer') => void;

  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
}

function fillImage(src: string): FlipbookImage {
  return { id: uuidv4(), src, x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT };
}

function createDefaultFlipbook(): Flipbook {
  return {
    id: uuidv4(),
    title: 'My Flipbook',
    pages: [
      { id: uuidv4(), type: 'cover',      backgroundColor: '#000', images: [fillImage('/images/cover.png')],   title: 'My Flipbook' },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-2.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-3.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-4.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-5.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-6.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-7.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-8.png')] },
      { id: uuidv4(), type: 'page',       backgroundColor: '#000', images: [fillImage('/images/slide-9.png')] },
      { id: uuidv4(), type: 'back-cover', backgroundColor: '#000', images: [fillImage('/images/back.png')] },
    ],
  };
}

export const useFlipbookStore = create<FlipbookStore>((set, get) => ({
  flipbook: createDefaultFlipbook(),
  currentPageIndex: 0,
  selectedImageId: null,
  mode: 'viewer',
  viewerBgColor: '#1a1a2e',

  setTitle: (title) =>
    set((s) => ({
      flipbook: {
        ...s.flipbook,
        title,
        pages: s.flipbook.pages.map((p) =>
          p.type === 'cover' ? { ...p, title } : p
        ),
      },
    })),

  addPage: () =>
    set((s) => {
      const newPage: FlipbookPage = {
        id: uuidv4(),
        type: 'page',
        backgroundColor: '#FFFEF7',
        images: [],
      };
      const pages = [...s.flipbook.pages];
      const backIndex = pages.findIndex((p) => p.type === 'back-cover');
      if (backIndex >= 0) {
        pages.splice(backIndex, 0, newPage);
      } else {
        pages.push(newPage);
      }
      return {
        flipbook: { ...s.flipbook, pages },
        currentPageIndex: backIndex >= 0 ? backIndex : pages.length - 1,
      };
    }),

  deletePage: (pageId) =>
    set((s) => {
      const page = s.flipbook.pages.find((p) => p.id === pageId);
      if (!page || page.type === 'cover' || page.type === 'back-cover') return s;
      const pages = s.flipbook.pages.filter((p) => p.id !== pageId);
      const newIndex = Math.min(s.currentPageIndex, pages.length - 1);
      return {
        flipbook: { ...s.flipbook, pages },
        currentPageIndex: newIndex,
        selectedImageId: null,
      };
    }),

  setCurrentPage: (index) =>
    set({ currentPageIndex: index, selectedImageId: null }),

  setPageColor: (pageId, color) =>
    set((s) => ({
      flipbook: {
        ...s.flipbook,
        pages: s.flipbook.pages.map((p) =>
          p.id === pageId ? { ...p, backgroundColor: color } : p
        ),
      },
    })),

  setPageTitle: (pageId, title) =>
    set((s) => ({
      flipbook: {
        ...s.flipbook,
        pages: s.flipbook.pages.map((p) =>
          p.id === pageId ? { ...p, title } : p
        ),
      },
    })),

  addImage: (src) => {
    const img = new Image();
    img.onload = () => {
      const s = get();
      const page = s.flipbook.pages[s.currentPageIndex];
      if (!page) return;

      const pageAspect = PAGE_WIDTH / PAGE_HEIGHT;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const isFillSize =
        (img.naturalWidth === PAGE_WIDTH && img.naturalHeight === PAGE_HEIGHT) ||
        Math.abs(imgAspect - pageAspect) < 0.02;

      const newImage: FlipbookImage = {
        id: uuidv4(),
        src,
        x: isFillSize ? 0 : 50,
        y: isFillSize ? 0 : 50,
        width: isFillSize ? PAGE_WIDTH : Math.min(img.naturalWidth, PAGE_WIDTH * 0.5),
        height: isFillSize ? PAGE_HEIGHT : Math.min(img.naturalHeight, PAGE_HEIGHT * 0.5),
      };
      const pages = s.flipbook.pages.map((p) =>
        p.id === page.id ? { ...p, images: [...p.images, newImage] } : p
      );
      set({
        flipbook: { ...s.flipbook, pages },
        selectedImageId: newImage.id,
      });
    };
    img.src = src;
  },

  updateImage: (imageId, updates) =>
    set((s) => ({
      flipbook: {
        ...s.flipbook,
        pages: s.flipbook.pages.map((p) => ({
          ...p,
          images: p.images.map((img) =>
            img.id === imageId ? { ...img, ...updates } : img
          ),
        })),
      },
    })),

  deleteImage: (imageId) =>
    set((s) => ({
      flipbook: {
        ...s.flipbook,
        pages: s.flipbook.pages.map((p) => ({
          ...p,
          images: p.images.filter((img) => img.id !== imageId),
        })),
      },
      selectedImageId: s.selectedImageId === imageId ? null : s.selectedImageId,
    })),

  selectImage: (imageId) => set({ selectedImageId: imageId }),

  setMode: (mode) => set({ mode, selectedImageId: null }),

  setViewerBgColor: (color) => set({ viewerBgColor: color }),

  saveToLocalStorage: () => {
    const { flipbook, viewerBgColor } = get();
    localStorage.setItem('flipbook-data', JSON.stringify(flipbook));
    localStorage.setItem('flipbook-viewer-bg', viewerBgColor);
  },

  loadFromLocalStorage: () => {
    const data = localStorage.getItem('flipbook-data');
    const bg = localStorage.getItem('flipbook-viewer-bg');
    if (data) {
      try {
        const flipbook = JSON.parse(data) as Flipbook;
        set({ flipbook, currentPageIndex: 0, selectedImageId: null, ...(bg ? { viewerBgColor: bg } : {}) });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  },
}));
