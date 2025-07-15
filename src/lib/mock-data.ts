import type { MediaFile, Category, FavPart } from '@/types';

export const categories: Category[] = [
  { id: 'cat-1', name: 'Landscapes', count: 2 },
  { id: 'cat-2', name: 'Cityscapes', count: 1 },
  { id: 'cat-3', name: 'Nature Documentaries', count: 1 },
  { id: 'cat-4', name: 'Abstract Art', count: 1 },
  { id: 'cat-5', name: 'Podcasts', count: 1 },
];

export const mediaFiles: MediaFile[] = [
  {
    id: 'media-1',
    type: 'video',
    title: 'Ocean Waves',
    url: 'https://placehold.co/1920x1080.mp4',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    category: 'Nature Documentaries',
    tags: ['ocean', 'nature', 'waves', 'calm'],
    isFavorite: true,
    metadata: {
      size: 15728640,
      createdAt: '2023-10-26T10:00:00Z',
      duration: 59,
      resolution: '1920x1080',
    },
  },
  {
    id: 'media-2',
    type: 'image',
    title: 'Mountain Sunset',
    url: 'https://placehold.co/1920x1080.png',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    category: 'Landscapes',
    tags: ['mountain', 'sunset', 'scenic'],
    isFavorite: false,
    metadata: {
      size: 4194304,
      createdAt: '2023-11-15T14:30:00Z',
      resolution: '4096x2160',
    },
  },
  {
    id: 'media-3',
    type: 'image',
    title: 'Downtown Lights',
    url: 'https://placehold.co/1920x1080.png',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    category: 'Cityscapes',
    tags: ['city', 'night', 'lights'],
    isFavorite: true,
    metadata: {
      size: 6291456,
      createdAt: '2023-12-01T20:00:00Z',
      resolution: '3840x2160',
    },
  },
  {
    id: 'media-4',
    type: 'audio',
    title: 'Future of AI Podcast',
    url: 'https://placehold.co/audio.mp3',
    category: 'Podcasts',
    tags: ['tech', 'ai', 'podcast'],
    isFavorite: false,
    metadata: {
      size: 31457280,
      createdAt: '2024-01-20T09:00:00Z',
      duration: 1800,
      artist: 'AI Enthusiasts',
    },
  },
  {
    id: 'media-5',
    type: 'image',
    title: 'Forest Path',
    url: 'https://placehold.co/1920x1080.png',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    category: 'Landscapes',
    tags: ['forest', 'path', 'greenery'],
    isFavorite: true,
    metadata: {
      size: 5242880,
      createdAt: '2024-02-10T11:45:00Z',
      resolution: '4500x3000',
    },
  },
  {
    id: 'media-6',
    type: 'image',
    title: 'Abstract Colors',
    url: 'https://placehold.co/1920x1080.png',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    category: 'Abstract Art',
    tags: ['abstract', 'colorful', 'modern'],
    isFavorite: false,
    metadata: {
      size: 3145728,
      createdAt: '2024-03-05T18:20:00Z',
      resolution: '3000x3000',
    },
  },
];

export const favParts: FavPart[] = [
  {
    id: 'fav-1',
    mediaId: 'media-1',
    title: 'The big wave',
    startTime: 10,
    endTime: 25,
    tags: ['epic', 'nature'],
  },
];
