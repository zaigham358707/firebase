

export interface Category {
  id: string;
  name: string;
  count: number;
}

export type View = 'dashboard' | 'favorites' | 'fav-parts' | 'recent' | 'large-files' | 'duplicates' | 'untagged' | 'comparison' | 'uploads' | 'ai-assistant' | Category | 'search';

export interface MediaFile {
  id: string;
  type: 'video' | 'image' | 'audio' | 'document' | 'archive';
  title: string;
  url: string;
  thumbnailUrl?: string;
  category: string;
  tags: string[];
  isFavorite: boolean;
  isLocal?: boolean; // Flag to indicate if the URL is a temporary blob URL
  rating: number;
  metadata: {
    size: number;
    createdAt: string; 
    duration?: number;
    resolution?: string; 
    artist?: string;
    album?: string;
    lastPlayed?: number;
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

export interface AppSettings {
    theme: 'light' | 'dark';
    cardSize: 'small' | 'medium' | 'large' | 'extralarge';
    showTags: boolean;
    showSize: boolean;
    showDate: boolean;
    showResolution: boolean;
    showDuration: boolean;
    showCategory: boolean;
    showFavoriteIcon: boolean;
    showRating: boolean;
    cardStyle: 'default' | 'flat' | 'minimal';
    hoverEffect: 'glow' | 'scale' | 'none';
    animationSpeed: 'fast' | 'normal' | 'slow';
    enableAnimations: boolean;
    defaultSort: 'createdAt-desc' | 'createdAt-asc' | 'title-asc' | 'title-desc' | 'size-asc' | 'size-desc' | 'rating-asc' | 'rating-desc' | 'duration-desc' | 'duration-asc' | 'resolution-desc' | 'resolution-asc';
    thumbnailFit: 'cover' | 'contain';
    openInExternalPlayer: boolean;
    sidebarSize: number;
    sidebarCollapsed: boolean;
}

export interface VideoCellState {
  media: MediaFile | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  isMuted: boolean;
  isLooping: boolean;
  volume: number;
  playbackRate: number;
  startTime: number;
  transform: {
    scale: number;
    rotate: number;
    flipX: boolean;
    skew: number;
    translateX: number;
    translateY: number;
  };
  aspectRatio: 'contain' | 'cover' | 'fill';
}

export interface Snapshot {
    id: string;
    dataUrl: string;
    title: string;
    timestamp: number;
}

export interface GridStatePreset {
    id: string;
    name: string;
    gridType: '1x1' | '2x1' | '1x2' | '2x2' | '3x2' | '3x3' | "4x3" | "4x4";
    gridState: VideoCellState[];
}

export interface UploadTask {
    id: string;
    name: string;
    progress: number;
    status: 'starting' | 'analyzing' | 'processing thumbnail' | 'complete' | 'error';
}

export interface VideoPlayerSettings {
    autoplay: boolean;
    startMuted: boolean;
    defaultVolume: number;
    loop: boolean;
    defaultPlaybackRate: number;
    seekSeconds: number;
    onClipEnd: 'replay' | 'pause' | 'loop';
    controlBarSize: 'small' | 'medium' | 'large';
    showTitle: boolean;
    showSkipButtons: boolean;
    showPipButton: boolean;
    showSettingsButton: boolean;
    showHelpButton: boolean;
    showClipButton: boolean;
    autoHideControls: boolean;
    autoHideDelay: number;
    enableSwipeSeek: boolean;
    enableDoubleClickFullscreen: boolean;
    enableSingleClickPlayPause: boolean;
    enableScrollToAdjustVolume: boolean;
    rememberVolume: boolean;
    resumePlayback: boolean;
}
