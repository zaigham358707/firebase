
"use client";

import * as React from 'react';
import type { MediaFile, Category, FavPart, AppSettings, View, UploadTask } from '@/types';
import { useToast } from './use-toast';

const defaultSettings: AppSettings = {
    theme: 'dark',
    cardSize: 'medium',
    showTags: true,
    showSize: true,
    showDate: true,
    showResolution: true,
    showDuration: true,
    showCategory: false,
    showFavoriteIcon: true,
    cardStyle: 'default',
    hoverEffect: 'glow',
    animationSpeed: 'normal',
    enableAnimations: true,
    defaultSort: 'createdAt-desc',
    thumbnailFit: 'cover',
    showRating: true,
    openInExternalPlayer: false,
    sidebarSize: 20,
    sidebarCollapsed: false,
};

type FilterType = "all" | "video" | "image" | "audio" | "document" | "archive" | "short-form";

export function useMediaState() {
  const [mediaFiles, setMediaFiles] = React.useState<MediaFile[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [favParts, setFavParts] = React.useState<FavPart[]>([]);
  const [settings, setSettings] = React.useState<AppSettings>(defaultSettings);
  const [activeView, setActiveView] = React.useState<View>("dashboard");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<FilterType>("all");
  const [uploadTasks, setUploadTasks] = React.useState<UploadTask[]>([]);
  const { toast } = useToast();

  // Load state from localStorage on initial mount
  React.useEffect(() => {
    try {
        const savedSettings = localStorage.getItem('mediaVerseSettings');
        if (savedSettings) {
            setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
        }

        const savedMedia = localStorage.getItem('mediaVerseMedia');
        if (savedMedia) {
            const loadedMedia = JSON.parse(savedMedia) as MediaFile[];
            // Invalidate blob URLs on load
            setMediaFiles(loadedMedia.map(m => ({ ...m, url: m.isLocal ? '' : m.url })));
        }

        const savedFavs = localStorage.getItem('mediaVerseFavs');
        if (savedFavs) {
            setFavParts(JSON.parse(savedFavs));
        }

        const savedCategories = localStorage.getItem('mediaVerseCategories');
        if (savedCategories) {
            setCategories(JSON.parse(savedCategories));
        }
    } catch (error) {
        console.error("Failed to load state from localStorage", error);
        toast({ variant: 'destructive', title: 'Error loading data', description: 'Could not load saved data from your browser.' });
    }
  }, [toast]);

  // Save state to localStorage whenever it changes
  React.useEffect(() => {
    try {
        localStorage.setItem('mediaVerseSettings', JSON.stringify(settings));
        // Only save media if it's not empty, to avoid overwriting on first load
        if (mediaFiles.length > 0) {
          const savableMedia = mediaFiles.map(m => {
              // Don't save blob URLs
              const { url, ...rest } = m;
              return { ...rest, url: m.isLocal ? '' : url, isLocal: !!m.isLocal };
          });
          localStorage.setItem('mediaVerseMedia', JSON.stringify(savableMedia));
        }
        if (favParts.length > 0) {
            localStorage.setItem('mediaVerseFavs', JSON.stringify(favParts));
        }
        if (categories.length > 0) {
            localStorage.setItem('mediaVerseCategories', JSON.stringify(categories));
        }
    } catch (error) {
        console.error("Failed to save state to localStorage", error);
        toast({ variant: 'destructive', title: 'Error saving data', description: 'Could not save data to your browser.' });
    }
  }, [settings, mediaFiles, favParts, categories, toast]);

  const getResolutionValue = (resolution?: string): number => {
    if (!resolution) return 0;
    const parts = resolution.split('x');
    if (parts.length !== 2) return 0;
    return parseInt(parts[0]) * parseInt(parts[1]);
  };
  
  const isShortForm = (resolution?: string): boolean => {
    if (!resolution) return false;
    const parts = resolution.split('x');
    if (parts.length !== 2) return false;
    const width = parseInt(parts[0]);
    const height = parseInt(parts[1]);
    if (isNaN(width) || isNaN(height)) return false;
    return height > width;
  };

  const filteredMedia = React.useMemo(() => {
    let media = [...mediaFiles];

    // Main View Filter
    if (activeView === "favorites") {
      media = media.filter((file) => file.isFavorite);
    } else if (typeof activeView === "object" && "id" in activeView) {
      media = media.filter((file) => file.category === activeView.name);
    } else if (typeof activeView === 'string' && !['dashboard', 'comparison', 'uploads', 'ai-assistant'].includes(activeView)) {
        let smartFilteredMedia = [...media];
        switch(activeView) {
            case 'recent':
                smartFilteredMedia.sort((a,b) => new Date(b.metadata.createdAt).getTime() - new Date(a.metadata.createdAt).getTime());
                media = smartFilteredMedia.slice(0, 20); // Show 20 most recent
                break;
            case 'large-files':
                smartFilteredMedia.sort((a, b) => b.metadata.size - a.metadata.size);
                media = smartFilteredMedia.filter(f => f.metadata.size > 10 * 1024 * 1024); // > 10MB
                break;
            case 'untagged':
                 media = smartFilteredMedia.filter(f => f.tags.length === 0 || (f.tags.length <= 2 && f.tags.includes('new') && f.tags.includes('local')));
                break;
            case 'duplicates':
                const seen = new Set();
                const duplicates = new Set();
                smartFilteredMedia.forEach(f => {
                    const key = `${f.title}|${f.metadata.size}`;
                    if (seen.has(key)) {
                        duplicates.add(key);
                    }
                    seen.add(key);
                });
                media = smartFilteredMedia.filter(f => duplicates.has(`${f.title}|${f.metadata.size}`));
                break;
        }
    }

    // Type Filter
    if (filterType === 'short-form') {
      media = media.filter(file => file.type === 'video' && isShortForm(file.metadata.resolution));
    } else if (filterType !== "all") {
      media = media.filter((file) => file.type === filterType);
    }

    // Search Query Filter
    if (searchQuery) {
        media = media.filter(file =>
            file.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }
    
    // Sorting Logic
    const [sortBy, sortOrder] = settings.defaultSort.split('-');
    media.sort((a, b) => {
        let valA, valB;
        switch(sortBy) {
            case 'title':
                valA = a.title.toLowerCase();
                valB = b.title.toLowerCase();
                break;
            case 'size':
                valA = a.metadata.size;
                valB = b.metadata.size;
                break;
            case 'rating':
                valA = a.rating || 0;
                valB = b.rating || 0;
                break;
            case 'duration':
                valA = a.metadata.duration || 0;
                valB = b.metadata.duration || 0;
                break;
            case 'resolution':
                valA = getResolutionValue(a.metadata.resolution);
                valB = getResolutionValue(b.metadata.resolution);
                break;
            case 'createdAt':
            default:
                valA = new Date(a.metadata.createdAt).getTime();
                valB = new Date(b.metadata.createdAt).getTime();
                break;
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    return media;
  }, [activeView, mediaFiles, filterType, searchQuery, settings.defaultSort]);

  return {
    mediaFiles,
    setMediaFiles,
    categories,
    setCategories,
    favParts,
    setFavParts,
    settings,
    setSettings,
    filteredMedia,
    activeView, 
    setActiveView,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType: setFilterType as React.Dispatch<React.SetStateAction<"all" | "video" | "image" | "audio" | "document" | "archive" | "short-form">>,
    uploadTasks,
    setUploadTasks
  }
}
