
"use client";

import * as React from "react";
import {
  SidebarProvider,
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
  Filter,
  ArrowUpDown,
  CheckSquare,
  BadgePlus,
  Trash2,
  Star,
  Folder,
  X,
  Smartphone,
  ChevronDown,
  FolderUp,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile, Category, FavPart, AppSettings, View, UploadTask } from "@/types";
import { useMediaState } from "@/hooks/use-media-state";

import { MediaGrid } from "./media-grid";
import { FavPartsList } from "./fav-parts-list";
import { VideoPlayer } from "./video-player";
import { ImageViewer } from "./image-viewer";
import { CategorySuggestion } from "./category-suggestion";
import { SettingsDialog } from "./settings-dialog";
import { GridSettingsPopover } from "./grid-settings-popover";
import { GridPlayer } from "./grid-player";
import { UploadProgress } from "./upload-progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "./ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { ManageTagsDialog } from "./manage-tags-dialog";
import { ManageCategoriesDialog } from "./manage-categories-dialog";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";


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
    { value: 'duration-asc', 'label': 'Duration (Shortest)' },
    { value: 'resolution-desc', 'label': 'Resolution (Highest)' },
    { value: 'resolution-asc', 'label': 'Resolution (Lowest)' },
];

const filterOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'video', label: 'Video', icon: Video },
    { value: 'image', label: 'Image', icon: ImageIcon },
    { value: 'audio', label: 'Audio', icon: Music },
    { value: 'short-form', label: 'Short-form', icon: Smartphone },
];

export function Dashboard() {
  const {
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
    setFilterType,
  } = useMediaState();

  const [layout, setLayout] = React.useState<"grid" | "list">("grid");
  const [selectedMedia, setSelectedMedia] = React.useState<MediaFile | null>(null);
  const [selectedClip, setSelectedClip] = React.useState<FavPart | null>(null);
  const [mediaForSuggestion, setMediaForSuggestion] = React.useState<MediaFile | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [uploadTasks, setUploadTasks] = React.useState<UploadTask[]>([]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const folderInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isSelectionMode, setIsSelectionMode] = React.useState(false);
  const [selectedFileIds, setSelectedFileIds] = React.useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [fileToDelete, setFileToDelete] = React.useState<string | null>(null);
  const [isTagsDialogOpen, setIsTagsDialogOpen] = React.useState(false);
  const [isCategoriesDialogOpen, setIsCategoriesDialogOpen] = React.useState(false);
  const [categoryToDragOver, setCategoryToDragOver] = React.useState<string | null>(null);

  const handleSelectMedia = React.useCallback(async (media: MediaFile) => {
    if (isSelectionMode) {
      handleToggleSelection(media.id);
      return;
    }

    const mediaToPlay = mediaFiles.find(f => f.id === media.id);
    if (!mediaToPlay?.url && mediaToPlay?.isLocal) {
        toast({
            variant: "destructive",
            title: "File Source Missing",
            description: "Please re-upload this file to play it.",
        });
        return;
    }
    
    if (settings.openInExternalPlayer) {
      if (mediaToPlay?.url) {
        try {
            const response = await fetch(mediaToPlay.url);
            if (!response.ok) throw new Error("Network response was not ok.");
            const blob = await response.blob();
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = mediaToPlay.title;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
            toast({
              title: "Download Started",
              description: `"${mediaToPlay.title}" is downloading. You can open it from your downloads folder.`
            });
        } catch (error) {
            console.error("Download error:", error);
            toast({
                variant: "destructive",
                title: "Download Failed",
                description: "Could not download the file. Please try again.",
            });
        }
      } else {
         toast({
            variant: "destructive",
            title: "Cannot Open File",
            description: "No valid URL found for this local file.",
        });
      }
      return;
    }

    setSelectedClip(null);
    setSelectedMedia(mediaToPlay);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelectionMode, mediaFiles, toast, settings.openInExternalPlayer]);

  const handlePlayClip = React.useCallback((clip: FavPart) => {
    const media = mediaFiles.find(m => m.id === clip.mediaId);
    if (media) {
      if (!media.url && media.isLocal) {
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

  const handleUpdateMediaProgress = React.useCallback((mediaId: string, progress: number) => {
    setMediaFiles(prev => prev.map(m => m.id === mediaId ? { ...m, metadata: { ...m.metadata, lastPlayed: progress } } : m));
  }, [setMediaFiles]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    await processFiles(Array.from(files));
     if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
     if (folderInputRef.current) {
        folderInputRef.current.value = "";
    }
  };
  
 const processFiles = async (files: File[]) => {
    if (files.length === 0) return;
    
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
            isLocal: true,
            thumbnailUrl: thumbnailUrl,
            category: 'Uncategorized',
            tags: ['new', 'local'],
            isFavorite: false,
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
  }

  const handleToggleFavorite = React.useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMediaFiles((prev) =>
      prev.map((file) =>
        file.id === id ? { ...file, isFavorite: !file.isFavorite } : file
      )
    );
  }, [setMediaFiles]);

  const handleRatingChange = React.useCallback((id: string, rating: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMediaFiles((prev) => 
      prev.map((file) => file.id === id ? { ...file, rating } : file)
    );
  }, [setMediaFiles]);

  const handleTitleChange = React.useCallback((id: string, newTitle: string) => {
    setMediaFiles(prev => prev.map(m => m.id === id ? {...m, title: newTitle} : m));
  }, [setMediaFiles]);
  
  const handleDeleteFile = React.useCallback((id: string) => {
    setMediaFiles(prev => prev.filter(f => f.id !== id));
    setFavParts(prev => prev.filter(p => p.mediaId !== id));
    toast({ title: "File deleted." });
  }, [setMediaFiles, setFavParts, toast]);
  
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
  }, [setFavParts]);

  const handleDeleteClip = React.useCallback((clipId: string) => {
    setFavParts(prev => prev.filter(c => c.id !== clipId));
    toast({ title: "Favorite clip removed." });
  }, [setFavParts, toast]);

  const handleApplyCategory = React.useCallback((mediaId: string, newCategory: string) => {
    setMediaFiles(prev => prev.map(m => m.id === mediaId ? {...m, category: newCategory} : m));
  }, [setMediaFiles]);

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
  
  React.useEffect(() => {
    document.documentElement.className = settings.theme;
  }, [settings.theme]);

  const imageFiles = React.useMemo(() => filteredMedia.filter(f => f.type === 'image'), [filteredMedia]);
  const videoFiles = React.useMemo(() => filteredMedia.filter(f => f.type === 'video'), [filteredMedia]);

  const selectedImageIndex = React.useMemo(() => {
    if (selectedMedia?.type !== 'image') return -1;
    return imageFiles.findIndex(f => f.id === selectedMedia.id);
  }, [selectedMedia, imageFiles]);

  const selectedVideoIndex = React.useMemo(() => {
    if (selectedMedia?.type !== 'video') return -1;
    return videoFiles.findIndex(f => f.id === selectedMedia.id);
  }, [selectedMedia, videoFiles]);

  const handleImageViewerIndexChange = (newIndex: number) => {
    if (imageFiles[newIndex]) {
        setSelectedMedia(imageFiles[newIndex]);
    }
  };

  const handleVideoPlayerIndexChange = (newIndex: number) => {
    if (videoFiles[newIndex]) {
        setSelectedMedia(videoFiles[newIndex]);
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
    <>
      <DndContext onDragEnd={handleDragEnd} onDragOver={({ over }) => setCategoryToDragOver(over ? String(over.id) : null)}>
        <SidebarProvider>
          <MediaVerseSidebar
            activeView={activeView}
            setActiveView={setActiveView}
            categories={categories}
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
                    <h1 className="text-xl font-headline font-semibold tracking-tight">{getHeaderTitle()}</h1>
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
                            <Input type="search" placeholder="Search files, tags..." className="pl-9 bg-background/80 focus:bg-background transition-colors" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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
                                            {option.icon && React.createElement(option.icon, {className: "w-4 h-4 mr-2"})}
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
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="default">
                              {inProgressTaskCount > 0 ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Upload className="h-4 w-4 mr-2"/>}
                              {inProgressTaskCount > 0 ? `Uploading (${inProgressTaskCount})` : 'Upload'}
                              <ChevronDown className="w-4 h-4 ml-2"/>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                                  <Upload className="w-4 h-4 mr-2"/>
                                  Upload Files
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => folderInputRef.current?.click()}>
                                  <FolderUp className="w-4 h-4 mr-2"/>
                                  Upload Folder
                              </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                            multiple
                        />
                        <input
                            type="file"
                            ref={folderInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                            multiple
                            // @ts-ignore
                            webkitdirectory=""
                            mozdirectory=""
                        />
                        
                        <GridSettingsPopover settings={settings} setSettings={setSettings}>
                            <Button variant="ghost" size="icon"><SlidersHorizontal /></Button>
                        </GridSettingsPopover>

                  </div>
                </div>
                <div className="p-4 lg:p-6 bg-background/50">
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
                          onDeleteClip={handleDeleteClip}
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
        </SidebarProvider>
      </DndContext>
      
      <AnimatePresence>
        {selectedMedia?.type === 'video' && selectedVideoIndex !== -1 && (
          <VideoPlayer
            mediaFiles={videoFiles}
            currentIndex={selectedVideoIndex}
            onIndexChange={handleVideoPlayerIndexChange}
            clip={selectedClip}
            onClose={handleClosePlayer}
            onMarkClip={handleMarkClip}
            onProgressUpdate={handleUpdateMediaProgress}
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
        onAutoCategorize={(keywords) => {
            const keywordList = keywords.split('\n').map(k => k.trim()).filter(Boolean);
            if(keywordList.length === 0) return;

            const newCategories = new Set(categories.map(c => c.name));
            keywordList.forEach(keyword => newCategories.add(keyword));
            
            setCategories(Array.from(newCategories).map((name, i) => ({
                id: categories.find(c => c.name === name)?.id || `cat-${Date.now()}-${i}`,
                name: name,
                count: 0
            })).sort((a,b) => a.name.localeCompare(b.name)));

            setMediaFiles(prev => prev.map(file => {
                const matchingKeyword = keywordList.find(keyword => file.title.toLowerCase().includes(keyword.toLowerCase()));
                if (matchingKeyword) {
                    return { ...file, category: matchingKeyword };
                }
                return file;
            }));

            toast({
                title: "Auto-Categorization Complete",
                description: `Scanned files for ${keywordList.length} keywords.`
            })
        }}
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
        onDeleteData={handleDeleteData}
      />
      
      <UploadProgress tasks={uploadTasks} onClearCompleted={() => setUploadTasks(tasks => tasks.filter(t => t.status !== 'complete' && t.status !== 'error'))}/>
    </>
  );
}
