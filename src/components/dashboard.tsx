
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
  Filter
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { cn } from "@/lib/utils";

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

            // If video has no dimensions, it's likely an audio file or corrupt.
            if (video.videoWidth === 0 || video.videoHeight === 0) {
                 resolve({ 
                    thumbnailUrl: 'https://placehold.co/600x400.png',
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
                    thumbnailUrl: canvas.toDataURL('image/jpeg'),
                    resolution,
                    duration: video.duration
                });
            } else {
                 resolve({ 
                    thumbnailUrl: 'https://placehold.co/600x400.png',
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
};

const sortOptions = [
    { value: 'createdAt-desc', label: 'Newest First' },
    { value: 'createdAt-asc', label: 'Oldest First' },
    { value: 'title-asc', label: 'Title (A-Z)' },
    { value: 'title-desc', label: 'Title (Z-A)' },
    { value: 'size-desc', label: 'Size (Largest)' },
    { value: 'size-asc', label: 'Size (Smallest)' },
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

  const handleSelectMedia = (media: MediaFile) => {
    // Check if the URL is a blob URL that might have been invalidated
    if (media.url.startsWith('blob:') && !media.isLocal) {
        toast({
            variant: "destructive",
            title: "File Source Missing",
            description: "Please re-upload this file to play it. Local files are not persisted across sessions.",
        });
        return;
    }
    setSelectedClip(null);
    setSelectedMedia(media);
  }

  const handlePlayClip = (clip: FavPart) => {
    const media = mediaFiles.find(m => m.id === clip.mediaId);
    if (media) {
      if (media.url.startsWith('blob:') && !media.isLocal) {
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
  }

  const handleClosePlayer = () => {
    setSelectedMedia(null);
    setSelectedClip(null);
  }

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

    const processedFiles = await Promise.all(initialTasks.map(async (task) => {
      const file = files.find(f => f.name === task.name);
      if (!file) return null;

      try {
        const updateProgress = (progress: number, status?: string) => {
          setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress, status: status || t.status } : t));
        };
        
        updateProgress(5, 'analyzing');

        let fileType: MediaFile['type'] = 'document';
        let thumbnailUrl = 'https://placehold.co/400x400.png';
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
            thumbnailUrl = URL.createObjectURL(file);
            updateProgress(100, 'complete');
        } else if (file.name.match(/\.(zip|rar|7z|tar)$/i)) {
            fileType = 'archive';
            updateProgress(100, 'complete');
        } else {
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
            isLocal: true, // Mark as having a valid local blob url
            metadata: {
              size: file.size,
              createdAt: new Date().toISOString(),
              resolution,
              duration
            },
        };
        updateProgress(100, 'complete');
        return newMedia;
      } catch (error) {
        console.error("File processing failed:", error);
        setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress: 100, status: 'error' } : t));
        return null;
      }
    }));
    
    const successfulFiles = processedFiles.filter((f): f is MediaFile => f !== null);
    if(successfulFiles.length > 0) {
      setMediaFiles(prev => [...successfulFiles, ...prev]);
      toast({
          title: `${successfulFiles.length} file(s) added successfully!`,
          description: "They are now available in your library.",
      });
    }

    if (successfulFiles.length !== files.length) {
        toast({
            variant: 'destructive',
            title: 'Upload Issue',
            description: `${files.length - successfulFiles.length} file(s) failed to process.`,
        });
    }
    
    setIsUploading(false);
  }

  const handleToggleFavorite = (id: string) => {
    setMediaFiles((prev) =>
      prev.map((file) =>
        file.id === id ? { ...file, isFavorite: !file.isFavorite } : file
      )
    );
  };

  const handleMarkClip = (clip: Omit<FavPart, 'id'>) => {
    setFavParts(prev => [...prev, { ...clip, id: `fav-${Date.now()}` }]);
  };

  const handleApplyCategory = (mediaId: string, newCategory: string) => {
    setMediaFiles(prev => prev.map(m => m.id === mediaId ? {...m, category: newCategory} : m));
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
            // Mark all loaded media as not having a valid local blob url
            setMediaFiles(loadedMedia.map(m => ({ ...m, isLocal: false })));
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
        // Only save media if it's not empty, to prevent overwriting on first load with empty array
        if (mediaFiles.length > 0) {
            // Before saving, revoke any temporary blob URLs that aren't also data URLs
            const savableMedia = mediaFiles.map(m => {
                const newM = {...m};
                if (newM.url.startsWith('blob:')) {
                    // keep thumbnail
                }
                return newM;
            })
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


  return (
    <SidebarProvider>
      <MediaVerseSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        categories={categories}
        onSettingsClick={() => setIsSettingsOpen(true)}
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

                    <Button variant="default" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                      {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Upload className="h-4 w-4 mr-2"/>}
                      {isUploading ? 'Uploading...' : 'Upload'}
                    </Button>
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        multiple
                        accept="video/*,image/*,audio/*,application/pdf,application/zip,application/x-rar-compressed,application/x-7z-compressed"
                    />
                    
                    <GridSettingsPopover settings={settings} setSettings={setSettings}>
                        <Button variant="ghost" size="icon"><SlidersHorizontal /></Button>
                    </GridSettingsPopover>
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
  );
}
