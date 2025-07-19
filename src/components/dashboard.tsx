
"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarInset,
} from "@/components/ui/sidebar";
import { MediaVerseSidebar } from "@/components/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Upload,
  Loader2,
  XCircle,
  Video,
  ImageIcon,
  Music,
  FileText,
  Archive,
  ArrowUpDown,
  Filter,
  CheckSquare,
  BadgePlus,
  Trash2,
  Star,
  Folder,
  X
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile, Category, FavPart, AppSettings, View, UploadTask } from "@/types";

import { MediaGrid } from "./media-grid";
import { FavPartsList } from "./fav-parts-list";
import { VideoPlayer } from "./video-player";
import { ImageViewer } from "./image-viewer";
import { CategorySuggestion } from "./category-suggestion";
import { SettingsDialog } from "./settings-dialog";
import { GridSettingsPopover } from "./grid-settings-popover";
import { GridPlayer } from "./grid-player";
import { UploadProgress } from "./upload-progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { ManageTagsDialog } from "./manage-tags-dialog";
import { ManageCategoriesDialog } from "./manage-categories-dialog";
import { DndContext, useDndMonitor, type DragEndEvent } from "@dnd-kit/core";

async function generateVideoThumbnail(
  file: File,
  onProgress: (progress: number) => void
): Promise<{ thumbnailUrl: string; resolution: string; duration: number }> {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.src = URL.createObjectURL(file);

        let thumbnailCaptured = false;

        video.onloadeddata = () => {
            onProgress(30);
            setTimeout(() => {
                if (!thumbnailCaptured) {
                    video.currentTime = Math.min(1, video.duration / 2);
                }
            }, 200);
        };

        video.onseeked = () => {
            if (thumbnailCaptured) return;
            thumbnailCaptured = true;
            onProgress(70);
            
            const canvas = document.createElement('canvas');
            const resolution = `${video.videoWidth}x${video.videoHeight}`;

            if (video.videoWidth === 0 || video.videoHeight === 0) {
                 resolve({ 
                    thumbnailUrl: '', // Will be handled by the card
                    resolution: 'N/A',
                    duration: video.duration || 0
                 });
                 URL.revokeObjectURL(video.src);
                 return;
            }

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                onProgress(90);
                // Return as data URL for localStorage persistence
                resolve({
                    thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8), 
                    resolution,
                    duration: video.duration
                });
            } else {
                 resolve({ 
                    thumbnailUrl: '',
                    resolution: 'N/A',
                    duration: video.duration || 0
                 });
            }
            URL.revokeObjectURL(video.src);
            onProgress(100);
        };

        video.onerror = (e) => {
            console.error("Video processing error:", e);
            reject(new Error("Error processing video file."));
            URL.revokeObjectURL(video.src);
        };
    });
}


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
};

const sortOptions = [
    { value: 'createdAt-desc', label: 'Newest First' },
    { value: 'createdAt-asc', label: 'Oldest First' },
    { value: 'title-asc', label: 'Title (A-Z)' },
    { value: 'title-desc', label: 'Title (Z-A)' },
    { value: 'size-desc', label: 'Size (Largest)' },
    { value: 'size-asc', label: 'Size (Smallest)' },
    { value: 'rating-desc', label: 'Rating (Highest)' },
    { value: 'rating-asc', label: 'Rating (Lowest)' },
    { value: 'duration-desc', label: 'Duration (Longest)' },
    { value: 'duration-asc', label: 'Duration (Shortest)' },
    { value: 'resolution-desc', label: 'Resolution (Highest)' },
    { value: 'resolution-asc', label: 'Resolution (Lowest)' },
];

const filterOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'video', label: 'Video', icon: Video },
    { value: 'image', label: 'Image', icon: ImageIcon },
    { value: 'audio', label: 'Audio', icon: Music },
];

export function Dashboard() {
  const [mediaFiles, setMediaFiles] = React.useState<MediaFile[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [favParts, setFavParts] = React.useState<FavPart[]>([]);

  const [activeView, setActiveView] = React.useState<View>("dashboard");
  const [selectedMedia, setSelectedMedia] = React.useState<MediaFile | null>(null);
  const [selectedClip, setSelectedClip] = React.useState<FavPart | null>(null);
  const [mediaForSuggestion, setMediaForSuggestion] = React.useState<MediaFile | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [settings, setSettings] = React.useState<AppSettings>(defaultSettings);
  const [uploadTasks, setUploadTasks] = React.useState<UploadTask[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);


  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<"all" | "video" | "image" | "audio" | "document" | "archive">("all");
  const [layout, setLayout] = React.useState<"grid" | "list">("grid");
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isSelectionMode, setIsSelectionMode] = React.useState(false);
  const [selectedFileIds, setSelectedFileIds] = React.useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [fileToDelete, setFileToDelete] = React.useState<string | null>(null);
  const [isTagsDialogOpen, setIsTagsDialogOpen] = React.useState(false);
  const [isCategoriesDialogOpen, setIsCategoriesDialogOpen] = React.useState(false);
  const [categoryToDragOver, setCategoryToDragOver] = React.useState<string | null>(null);


  const handleSelectMedia = React.useCallback((media: MediaFile) => {
    if (isSelectionMode) {
      handleToggleSelection(media.id);
      return;
    }

    if (!media.isLocal && !media.url) {
        toast({
            variant: "destructive",
            title: "File Source Missing",
            description: "Please re-upload this file to play it. Local files are not persisted across sessions.",
        });
        return;
    }
    setSelectedClip(null);
    setSelectedMedia(media);
  }, [isSelectionMode, toast]);

  const handlePlayClip = React.useCallback((clip: FavPart) => {
    const media = mediaFiles.find(m => m.id === clip.mediaId);
    if (media) {
      if (!media.isLocal && !media.url) {
        toast({
            variant: "destructive",
            title: "File Source Missing",
            description: `The video for this clip (${media.title}) needs to be re-uploaded.`,
        });
        return;
      }
      setSelectedClip(clip);
      setSelectedMedia(media);
    }
  }, [mediaFiles, toast]);

  const handleClosePlayer = React.useCallback(() => {
    setSelectedMedia(null);
    setSelectedClip(null);
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    await processFiles(Array.from(files));
     if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
 const processFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setIsUploading(true);
    
    const initialTasks: UploadTask[] = files.map(file => ({
      id: `upload-${file.name}-${Date.now()}`,
      name: file.name,
      progress: 0,
      status: 'starting'
    }));

    setUploadTasks(prev => [...initialTasks, ...prev]);

    let successfulUploads = 0;
    
    for (const task of initialTasks) {
      const file = files.find(f => f.name === task.name);
      if (!file) continue;

      try {
        const updateProgress = (progress: number, status?: string) => {
          setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress, status: status || t.status } : t));
        };
        
        updateProgress(5, 'analyzing');

        let fileType: MediaFile['type'] = 'document';
        let thumbnailUrl = '';
        let resolution;
        let duration;

        if (file.type.startsWith('video')) {
            fileType = 'video';
            updateProgress(10, 'processing thumbnail');
            const videoData = await generateVideoThumbnail(file, (p) => updateProgress(10 + (p * 0.8)));
            thumbnailUrl = videoData.thumbnailUrl;
            resolution = videoData.resolution;
            duration = videoData.duration;
        } else if (file.type.startsWith('audio')) {
            fileType = 'audio';
            updateProgress(100, 'complete');
        } else if (file.type.startsWith('image')) {
            fileType = 'image';
            thumbnailUrl = await new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target?.result as string);
                reader.readAsDataURL(file);
            });
            updateProgress(100, 'complete');
        } else if (file.name.match(/\.(zip|rar|7z|tar)$/i)) {
            fileType = 'archive';
            updateProgress(100, 'complete');
        } else {
             fileType = 'document';
             updateProgress(100, 'complete');
        }
        
        const newMedia: MediaFile = {
            id: `local-${Date.now()}-${file.name}`,
            type: fileType,
            title: file.name,
            url: URL.createObjectURL(file),
            thumbnailUrl: thumbnailUrl,
            category: 'Uncategorized',
            tags: ['new', 'local'],
            isFavorite: false,
            isLocal: true,
            rating: 0,
            metadata: {
              size: file.size,
              createdAt: new Date().toISOString(),
              resolution,
              duration
            },
        };
        updateProgress(100, 'complete');
        setMediaFiles(prev => [newMedia, ...prev]);
        successfulUploads++;
      } catch (error) {
        console.error("File processing failed:", error);
        setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress: 100, status: 'error' } : t));
      }
    }
    
    if (successfulUploads > 0) {
      toast({
          title: `${successfulUploads} file(s) added successfully!`,
          description: "They are now available in your library.",
      });
    }

    if (successfulUploads !== files.length) {
        toast({
            variant: 'destructive',
            title: 'Upload Issue',
            description: `${files.length - successfulUploads} file(s) failed to process.`,
        });
    }

    const anyStillUploading = uploadTasks.some(t => t.status !== 'complete' && t.status !== 'error');
    if (!anyStillUploading) {
        setIsUploading(false);
    }
  }

  const handleToggleFavorite = React.useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMediaFiles((prev) =>
      prev.map((file) =>
        file.id === id ? { ...file, isFavorite: !file.isFavorite } : file
      )
    );
  }, []);

  const handleRatingChange = React.useCallback((id: string, rating: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMediaFiles((prev) => 
      prev.map((file) => file.id === id ? { ...file, rating } : file)
    );
  }, []);

  const handleTitleChange = React.useCallback((id: string, newTitle: string) => {
    setMediaFiles(prev => prev.map(m => m.id === id ? {...m, title: newTitle} : m));
  }, []);
  
  const handleDeleteFile = React.useCallback((id: string) => {
    setMediaFiles(prev => prev.filter(f => f.id !== id));
    setFavParts(prev => prev.filter(p => p.mediaId !== id));
    toast({ title: "File deleted." });
  }, [toast]);
  
  const handleConfirmDelete = () => {
    if (fileToDelete) {
      handleDeleteFile(fileToDelete);
    } else if (selectedFileIds.size > 0) {
      setMediaFiles(prev => prev.filter(f => !selectedFileIds.has(f.id)));
      setFavParts(prev => prev.filter(p => !selectedFileIds.has(p.mediaId)));
      toast({ title: `${selectedFileIds.size} files deleted.` });
      handleExitSelectionMode();
    }
    setFileToDelete(null);
    setShowDeleteConfirm(false);
  };


  const handleMarkClip = React.useCallback((clip: Omit<FavPart, 'id'>) => {
    setFavParts(prev => [...prev, { ...clip, id: `fav-${Date.now()}` }]);
  }, []);

  const handleApplyCategory = (mediaId: string, newCategory: string) => {
    setMediaFiles(prev => prev.map(m => m.id === mediaId ? {...m, category: newCategory} : m));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { over, active } = event;
    setCategoryToDragOver(null);
    
    if (over && over.id.startsWith('category-drop-') && active.id.startsWith('media-')) {
        const categoryId = String(over.id).replace('category-drop-', '');
        const mediaId = String(active.id).replace('media-', '');
        const category = categories.find(c => c.id === categoryId);

        if (category) {
            handleApplyCategory(mediaId, category.name);
            toast({
                title: "Category Updated",
                description: `Moved to "${category.name}".`,
            });
        }
    }
  };

  const getResolutionValue = (resolution?: string): number => {
    if (!resolution) return 0;
    const parts = resolution.split('x');
    if (parts.length !== 2) return 0;
    return parseInt(parts[0]) * parseInt(parts[1]);
  };

  const filteredMedia = React.useMemo(() => {
    let media = [...mediaFiles];

    // Main View Filter
    if (activeView === "favorites") {
      media = media.filter((file) => file.isFavorite);
    } else if (typeof activeView === "object" && "id" in activeView) {
      media = media.filter((file) => file.category === activeView.name);
    } else if (typeof activeView === 'string' && activeView !== 'dashboard' && activeView !== 'comparison') {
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
                 media = smartFilteredMedia.filter(f => f.tags.length === 0 || (f.tags.length === 2 && f.tags.includes('new') && f.tags.includes('local')));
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
    if (filterType !== "all") {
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
  
  const resetFilters = () => {
    setActiveView('dashboard');
    setFilterType('all');
    setSearchQuery('');
  }

  const getHeaderTitle = () => {
    if (activeView === "dashboard") return "All Files";
    if (activeView === "favorites") return "Favorites";
    if (activeView === "fav-parts") return "Favorite Clips";
    if (activeView === "recent") return "Recent";
    if (activeView === "large-files") return "Large Files";
    if (activeView === "duplicates") return "Duplicates";
    if (activeView === "untagged") return "Untagged";
    if (activeView === "comparison") return "Grid Player";
    if (searchQuery) return `Search results for "${searchQuery}"`;
    if (typeof activeView === "object" && "name" in activeView) return activeView.name;
    return "MediaVerse";
  };
  
  const isFilteredView = activeView !== 'dashboard' || filterType !== 'all' || searchQuery !== '';
  
  // Load state from localStorage on initial mount
  React.useEffect(() => {
    try {
        const savedSettings = localStorage.getItem('mediaVerseSettings');
        if (savedSettings) {
            setSettings(JSON.parse(savedSettings));
        }

        const savedMedia = localStorage.getItem('mediaVerseMedia');
        if (savedMedia) {
            const loadedMedia = JSON.parse(savedMedia) as MediaFile[];
            setMediaFiles(loadedMedia.map(m => ({ ...m, url: '', isLocal: false })));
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
    }
  }, []);

  // Save state to localStorage whenever it changes
  React.useEffect(() => {
    try {
        localStorage.setItem('mediaVerseSettings', JSON.stringify(settings));
        
        const savableMedia = mediaFiles.map(m => {
            const { url, isLocal, ...rest } = m;
            return { ...rest, url: isLocal ? url : '' };
        });
        localStorage.setItem('mediaVerseMedia', JSON.stringify(savableMedia));
        
        localStorage.setItem('mediaVerseFavs', JSON.stringify(favParts));
        localStorage.setItem('mediaVerseCategories', JSON.stringify(categories));
    } catch (error) {
        console.error("Failed to save state to localStorage", error);
    }
  }, [settings, mediaFiles, favParts, categories]);


  React.useEffect(() => {
    document.documentElement.className = settings.theme;
  }, [settings.theme]);

  const imageFiles = React.useMemo(() => filteredMedia.filter(f => f.type === 'image'), [filteredMedia]);
  const selectedImageIndex = React.useMemo(() => {
    if (selectedMedia?.type !== 'image') return -1;
    return imageFiles.findIndex(f => f.id === selectedMedia.id);
  }, [selectedMedia, imageFiles]);

  const handleImageViewerIndexChange = (newIndex: number) => {
    if (imageFiles[newIndex]) {
        setSelectedMedia(imageFiles[newIndex]);
    }
  };

  const handleToggleSelection = (id: string) => {
    const newSelection = new Set(selectedFileIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedFileIds(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedFileIds.size === filteredMedia.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(filteredMedia.map(f => f.id)));
    }
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedFileIds(new Set());
  };
  
  const handleBatchFavorite = (favorite: boolean) => {
    setMediaFiles(prev => prev.map(f => selectedFileIds.has(f.id) ? { ...f, isFavorite: favorite } : f));
    toast({ title: `${selectedFileIds.size} files ${favorite ? 'added to' : 'removed from'} favorites.` });
  };

  const handleBatchCategorize = (categoryName: string) => {
    setMediaFiles(prev => prev.map(f => selectedFileIds.has(f.id) ? { ...f, category: categoryName } : f));
     toast({ title: `${selectedFileIds.size} files moved to "${categoryName}".` });
  };

  const handleBatchTagging = (tagsToAdd: string[], tagsToRemove: string[]) => {
    setMediaFiles(prev => prev.map(f => {
      if (selectedFileIds.has(f.id)) {
        const newTags = new Set(f.tags);
        tagsToAdd.forEach(t => newTags.add(t));
        tagsToRemove.forEach(t => newTags.delete(t));
        return { ...f, tags: Array.from(newTags) };
      }
      return f;
    }));
    toast({ title: `Tags updated for ${selectedFileIds.size} files.`});
    setIsTagsDialogOpen(false);
  };
  
  const handleDeleteData = () => {
    localStorage.removeItem('mediaVerseSettings');
    localStorage.removeItem('mediaVerseMedia');
    localStorage.removeItem('mediaVerseFavs');
    localStorage.removeItem('mediaVerseCategories');
    window.location.reload();
  };

  const inProgressTaskCount = React.useMemo(() => {
    return uploadTasks.filter(t => t.status !== 'complete' && t.status !== 'error').length;
  }, [uploadTasks]);

  return (
    <DndContext onDragEnd={handleDragEnd} onDragOver={({ over }) => setCategoryToDragOver(over ? String(over.id) : null)}>
    <SidebarProvider>
      <MediaVerseSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        categories={categories}
        setCategories={setCategories}
        onSettingsClick={() => setIsSettingsOpen(true)}
        onManageCategories={() => setIsCategoriesDialogOpen(true)}
        categoryToDragOver={categoryToDragOver}
      />
      <SidebarInset>
        {activeView === 'comparison' ? (
           <GridPlayer
              allMediaFiles={mediaFiles}
              processFiles={processFiles}
            />
        ) : (
        <>
            <div className="h-16 flex flex-row items-center justify-between border-b px-4 lg:px-6 bg-card sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <h1 className="text-lg font-headline font-semibold">{getHeaderTitle()}</h1>
                <AnimatePresence>
                {filteredMedia.length > 0 && (
                  <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}>
                    <span className="text-sm text-muted-foreground">{filteredMedia.length} items</span>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2">
                
                    <div className="relative w-full max-w-sm hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input type="search" placeholder="Search files..." className="pl-9 bg-background focus:border-primary transition-colors" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <Filter className="w-4 h-4 mr-2"/>
                                {filterOptions.find(o => o.value === filterType)?.label || 'Filter By'}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuRadioGroup value={filterType} onValueChange={(v) => setFilterType(v as typeof filterType)}>
                                {filterOptions.map(option => (
                                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                                        {option.label}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <ArrowUpDown className="w-4 h-4 mr-2"/>
                                {sortOptions.find(o => o.value === settings.defaultSort)?.label || 'Sort By'}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuRadioGroup value={settings.defaultSort} onValueChange={(v) => setSettings({...settings, defaultSort: v as AppSettings['defaultSort']})}>
                                {sortOptions.map(option => (
                                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                                        {option.label}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>

                     {isFilteredView && (
                         <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground">
                            <XCircle className="w-4 h-4 mr-2"/>
                            Clear
                         </Button>
                    )}

                    <div className="bg-muted p-0.5 rounded-md hidden md:flex items-center">
                        <Button variant={layout === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setLayout('grid')}><LayoutGrid className="w-4 h-4"/></Button>
                        <Button variant={layout === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setLayout('list')}><List className="w-4 h-4"/></Button>
                    </div>

                    <Button variant="outline" onClick={() => setIsSelectionMode(!isSelectionMode)}>
                      <CheckSquare className="w-4 h-4 mr-2"/>
                      Select
                    </Button>
                    <Button variant="default" onClick={() => fileInputRef.current?.click()}>
                      {inProgressTaskCount > 0 ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Upload className="h-4 w-4 mr-2"/>}
                      {inProgressTaskCount > 0 ? `Uploading (${inProgressTaskCount})` : 'Upload'}
                    </Button>
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        multiple
                    />
                    
                    <GridSettingsPopover settings={settings} setSettings={setSettings}>
                        <Button variant="ghost" size="icon"><SlidersHorizontal /></Button>
                    </GridSettingsPopover>

                    <Button variant="destructive" size="sm" onClick={handleDeleteData}>
                      <Trash2 className="w-4 h-4 mr-2"/>
                      Delete Data
                    </Button>
              </div>
            </div>
            <div className="p-4 lg:p-6 bg-background">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeView === 'dashboard' ? `${filterType}-${searchQuery}` : (typeof activeView === 'string' ? `${activeView}-${searchQuery}` : `${activeView.id}-${searchQuery}`)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: settings.enableAnimations ? (settings.animationSpeed === 'fast' ? 0.1 : settings.animationSpeed === 'slow' ? 0.5 : 0.2) : 0 }}
                >
                  {activeView === "fav-parts" ? (
                    <FavPartsList 
                      favParts={favParts} 
                      mediaFiles={mediaFiles} 
                      onPlayClip={handlePlayClip}
                      settings={settings}
                    />
                  ) : (
                    <MediaGrid
                      mediaFiles={filteredMedia}
                      layout={layout}
                      settings={settings}
                      onSelectMedia={handleSelectMedia}
                      onToggleFavorite={handleToggleFavorite}
                      onSuggestCategory={setMediaForSuggestion}
                      onRatingChange={handleRatingChange}
                      onTitleChange={handleTitleChange}
                      onDeleteFile={(id) => {
                        setFileToDelete(id);
                        setShowDeleteConfirm(true);
                      }}
                      isSelectionMode={isSelectionMode}
                      selectedFileIds={selectedFileIds}
                      onToggleSelection={handleToggleSelection}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
        </>
        )}
      </SidebarInset>

      <AnimatePresence>
        {selectedMedia?.type === 'video' && (
          <VideoPlayer
            media={selectedMedia}
            clip={selectedClip}
            onClose={handleClosePlayer}
            onMarkClip={handleMarkClip}
          />
        )}
        {selectedMedia?.type === 'image' && selectedImageIndex !== -1 && (
          <ImageViewer
            mediaFiles={imageFiles}
            currentIndex={selectedImageIndex}
            onIndexChange={handleImageViewerIndexChange}
            onClose={() => setSelectedMedia(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSelectionMode && selectedFileIds.size > 0 && (
          <motion.div
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20"
          >
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border shadow-2xl">
              <span className="text-sm font-medium px-2">{selectedFileIds.size} selected</span>
              <Button size="sm" variant="outline" onClick={handleSelectAll}>
                  {selectedFileIds.size === filteredMedia.length ? 'Deselect All' : 'Select All'}
              </Button>
              <div className="h-6 w-px bg-border"/>
              <Button size="sm" variant="ghost" onClick={() => handleBatchFavorite(true)}><Star className="w-4 h-4 mr-2"/>Favorite</Button>
              <Button size="sm" variant="ghost" onClick={() => handleBatchFavorite(false)}><Star className="w-4 h-4 mr-2 fill-transparent"/>Unfavorite</Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="ghost"><Folder className="w-4 h-4 mr-2"/>Set Category</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center">
                  {categories.map(cat => (
                    <DropdownMenuItem key={cat.id} onClick={() => handleBatchCategorize(cat.name)}>
                      {cat.name}
                    </DropdownMenuItem>
                  ))}
                   <DropdownMenuItem key="uncategorized" onClick={() => handleBatchCategorize('Uncategorized')}>
                      Uncategorized
                    </DropdownMenuItem>
                  {categories.length > 0 && <DropdownMenuSeparator/>}
                  <DropdownMenuItem onClick={() => setIsCategoriesDialogOpen(true)}>Manage Categories...</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button size="sm" variant="ghost" onClick={() => setIsTagsDialogOpen(true)}><BadgePlus className="w-4 h-4 mr-2"/>Edit Tags</Button>
              <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => { setFileToDelete(null); setShowDeleteConfirm(true); }}><Trash2 className="w-4 h-4 mr-2"/>Delete</Button>
              <div className="h-6 w-px bg-border"/>
              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleExitSelectionMode}><X/></Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {fileToDelete ? 1 : selectedFileIds.size} file(s) and any associated clips. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <ManageTagsDialog 
        isOpen={isTagsDialogOpen}
        onClose={() => setIsTagsDialogOpen(false)}
        onApply={handleBatchTagging}
        selectedCount={selectedFileIds.size}
      />
      
      <ManageCategoriesDialog
        isOpen={isCategoriesDialogOpen}
        onClose={() => setIsCategoriesDialogOpen(false)}
        categories={categories}
        setCategories={setCategories}
      />


      {mediaForSuggestion && (
        <CategorySuggestion
          media={mediaForSuggestion}
          onClose={() => setMediaForSuggestion(null)}
          onApplyCategory={handleApplyCategory}
        />
      )}

      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        setSettings={setSettings}
      />
      
      <UploadProgress tasks={uploadTasks} onClearCompleted={() => setUploadTasks(tasks => tasks.filter(t => t.status !== 'complete' && t.status !== 'error'))}/>

    </SidebarProvider>
    </DndContext>
  );
}

    


