export type ChapterId = 'prologue' | 'celebration' | 'prescription';

export interface GalleryItem {
  id: string;
  title: string;
  date: string;
  location: string;
  caption: string;
  src: string;
  aspect: 'wide' | 'square' | 'portrait';
}

export interface CustomMediaState {
  portraitUrl: string;
  gallery: GalleryItem[];
  voiceUrl: string | null;
  voiceName: string | null;
}

export const DEFAULT_PORTRAIT_URL = '/assets/aistudio/Sister__2ab0ecbd.jpeg';

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'grace-of-healing',
    title: 'The Quiet Grace of Healing',
    date: 'Dedicated Portrait',
    location: 'Rose Gold Series',
    caption: 'A quiet symbol of the warmth, kindness, and genuine care Aakansha Yadav brings to our family and everyone around her.',
    src: '/src/assets/images/akanksha_stethoscope_art_1797700900393.jpg',
    aspect: 'square',
  },
  {
    id: 'candlelit-blooms',
    title: 'Roses & Amethyst Evening',
    date: 'Birthday Table',
    location: 'Evening Still Life',
    caption: 'Garden roses, twilight lisianthus, and silk ribbon arranged to echo the softness and strength of your spirit.',
    src: '/src/assets/images/akanksha_celebration_flowers_1797700900308.jpg',
    aspect: 'wide',
  },
  {
    id: 'twilight-terrace',
    title: 'Under Twilight Skies',
    date: 'Celebration Mood',
    location: 'Above the Lights',
    caption: 'Here is to peaceful evenings, bright laughter, and every dream coming true for the best sister anyone could ask for.',
    src: '/src/assets/images/akanksha_evening_magic_1797700901992.jpg',
    aspect: 'wide',
  },
  {
    id: 'champagne-toast',
    title: 'A Toast to Your New Year',
    date: 'Midnight Celebration',
    location: 'Candlelit Toast',
    caption: 'May this chapter overflow with moments that make you pause, smile deeply, and feel endlessly celebrated.',
    src: '/src/assets/images/akanksha_birthday_table_1797700901951.jpg',
    aspect: 'wide',
  },
];
