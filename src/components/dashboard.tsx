
"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
} from "@/components/ui/sidebar";
import { MediaVerseSidebar } from "@/components/sidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Upload,
  Bell,
  BarChart2,
  Settings,
  MoreVertical
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { mediaFiles as initialMedia, categories as initialCategories, favParts as initialFavParts } from "@/lib/mock-data";
import type { MediaFile, Category, FavPart } from "@/types";

import { MediaGrid } from "./media-grid";
import { FavPartsList } from "./fav-parts-list";
import { VideoPlayer } from "./video-player";
import { ImageViewer } from "./image-viewer";
import { CategorySuggestion } from "./category-suggestion";
import { SettingsDialog } from "./settings-dialog";

type View = "dashboard" | "favorites" | "fav-parts" | Category | 'search';
type FilterType = "all" | "video" | "image" | "audio" | "document" | "archive";

async function generateVideoThumbnail(file: File): Promise<string> {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(file);
        video.currentTime = 1;
        video.onloadeddata = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg'));
            } else {
                resolve('https://placehold.co/600x400.png');
            }
            URL.revokeObjectURL(video.src);
        };
        video.onerror = () => {
            resolve('https://placehold.co/600x400.png');
            URL.revokeObjectURL(video.src);
        };
    });
}

export function Dashboard() {
  const [mediaFiles, setMediaFiles] = React.useState<MediaFile[]>(initialMedia);
  const [categories, setCategories] = React.useState<Category[]>(initialCategories);
  const [favParts, setFavParts] = React.useState<FavPart[]>(initialFavParts);

  const [activeView, setActiveView] = React.useState<View>("dashboard");
  const [selectedMedia, setSelectedMedia] = React.useState<MediaFile | null>(null);
  const [selectedClip, setSelectedClip] = React.useState<FavPart | null>(null);
  const [mediaForSuggestion, setMediaForSuggestion] = React.useState<MediaFile | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<FilterType>("all");
  const [layout, setLayout] = React.useState<"grid" | "list">("grid");
  const [cardSize, setCardSize] = React.useState<'small' | 'medium' | 'large'>('medium');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSelectMedia = (media: MediaFile) => {
    setSelectedClip(null);
    setSelectedMedia(media);
  }

  const handlePlayClip = (clip: FavPart) => {
    const media = mediaFiles.find(m => m.id === clip.mediaId);
    if (media) {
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
    if (!files) return;

    const newMediaFilesPromises = Array.from(files).map(async (file) => {
        let fileType: MediaFile['type'] = 'image';
        if (file.type.startsWith('video')) fileType = 'video';
        else if (file.type.startsWith('audio')) fileType = 'audio';

        const objectUrl = URL.createObjectURL(file);

        let thumbnailUrl = 'https://placehold.co/600x400.png';
        if (fileType === 'image') {
            thumbnailUrl = objectUrl;
        } else if (fileType === 'video') {
            thumbnailUrl = await generateVideoThumbnail(file);
        }

        const newMedia: MediaFile = {
            id: `local-${Date.now()}-${file.name}`,
            type: fileType,
            title: file.name,
            url: objectUrl,
            thumbnailUrl: thumbnailUrl,
            category: 'Uncategorized',
            tags: ['new', 'local'],
            isFavorite: false,
            metadata: {
              size: file.size,
              createdAt: new Date().toISOString(),
            },
        };
        return newMedia;
    });

    const newMediaFiles = await Promise.all(newMediaFilesPromises);
    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };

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
    let media = mediaFiles;

    if (activeView === "favorites") {
      media = media.filter((file) => file.isFavorite);
    } else if (typeof activeView === "object" && "id" in activeView) {
      media = media.filter((file) => file.category === activeView.name);
    }

    if (filterType !== "all") {
      media = media.filter((file) => file.type === filterType);
    }

    if (searchQuery) {
        media = media.filter(file =>
            file.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }

    return media;
  }, [activeView, mediaFiles, filterType, searchQuery]);

  const getHeaderTitle = () => {
    if (activeView === "dashboard") return "All Files";
    if (activeView === "favorites") return "Favorites";
    if (activeView === "fav-parts") return "Favorite Clips";
    if (searchQuery) return `Search results for "${searchQuery}"`;
    if (typeof activeView === "object" && "name" in activeView) return activeView.name;
    return "MediaVerse";
  };

  return (
    <SidebarProvider>
      <MediaVerseSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        categories={categories}
        filterType={filterType}
        setFilterType={setFilterType}
      />
      <SidebarInset>
        <SidebarHeader className="h-16 flex flex-row items-center justify-between border-b px-4 lg:px-6 bg-card">
          <h1 className="text-lg font-headline font-semibold">{getHeaderTitle()}</h1>
          <div className="flex items-center gap-2">
            <div className="relative w-full max-w-sm hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search files, folders, and content..." className="pl-9 bg-background border-2 border-background focus:border-primary transition-colors" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>

            <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                <Button variant={layout === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setLayout('grid')}>
                    <LayoutGrid className="h-4 w-4"/>
                </Button>
                <Button variant={layout === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setLayout('list')}>
                    <List className="h-4 w-4"/>
                </Button>
            </div>

            <Button variant="default" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2"/>
              Upload
            </Button>
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                multiple
                accept="video/*,image/*,audio/*"
            />

            <Button variant="ghost" size="icon"><Bell /></Button>
            <Button variant="ghost" size="icon"><BarChart2 /></Button>
            <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)}><Settings /></Button>
            <Button variant="ghost" size="icon"><MoreVertical /></Button>

          </div>
        </SidebarHeader>
        <SidebarContent className="p-4 lg:p-6 bg-background">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView === 'dashboard' ? filterType : (typeof activeView === 'string' ? activeView : activeView.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeView === "fav-parts" ? (
                <FavPartsList favParts={favParts} mediaFiles={mediaFiles} onPlayClip={handlePlayClip}/>
              ) : (
                <MediaGrid
                  mediaFiles={filteredMedia}
                  layout={layout}
                  cardSize={cardSize}
                  onSelectMedia={handleSelectMedia}
                  onToggleFavorite={handleToggleFavorite}
                  onSuggestCategory={setMediaForSuggestion}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </SidebarContent>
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
        {selectedMedia?.type === 'image' && (
          <ImageViewer
            media={selectedMedia}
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
        cardSize={cardSize}
        setCardSize={setCardSize}
      />
    </SidebarProvider>
  );
}
