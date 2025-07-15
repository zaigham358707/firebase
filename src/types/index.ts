export interface Category {
  id: string;
  name: string;
  count: number;
}

export interface MediaFile {
  id: string;
  type: 'video' | 'image' | 'audio';
  title: string;
  url: string;
  thumbnailUrl?: string;
  category: string;
  tags: string[];
  isFavorite: boolean;
  metadata: {
    size: number;
    createdAt: string; 
    duration?: number;
    resolution?: string; 
    artist?: string;
    album?: string;
  };
}

export interface FavPart {
  id: string;
  mediaId: string;
  title: string;
  startTime: number;
  endTime: number;
  tags: string[];
}
