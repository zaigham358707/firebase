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

type View = "dashboard" | "favorites" | "fav-parts" | Category | 'search';

export function Dashboard() {
  const [mediaFiles, setMediaFiles] = React.useState<MediaFile[]>(initialMedia);
  const [categories] = React.useState<Category[]>(initialCategories);
  const [favParts, setFavParts] = React.useState<FavPart[]>(initialFavParts);
  
  const [activeView, setActiveView] = React.useState<View>("dashboard");
  const [selectedMedia, setSelectedMedia] = React.useState<MediaFile | null>(null);
  const [mediaForSuggestion, setMediaForSuggestion] = React.useState<MediaFile | null>(null);
  
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState("all");
  const [layout, setLayout] = React.useState<"grid" | "list">("grid");
  const fileInputRef = React.useRef<HTMLInputElement>(null);


  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newMediaFiles: MediaFile[] = Array.from(files).map(file => {
      const fileType = file.type.startsWith('video') ? 'video' : file.type.startsWith('image') ? 'image' : 'audio';
      const objectUrl = URL.createObjectURL(file);
      const newMedia: MediaFile = {
        id: `local-${Date.now()}-${file.name}`,
        type: fileType,
        title: file.name,
        url: objectUrl,
        thumbnailUrl: fileType === 'image' ? objectUrl : 'https://placehold.co/600x400.png',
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
    return "Data Platform";
  };

  return (
    <SidebarProvider>
      <MediaVerseSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        categories={categories}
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
            <Button variant="ghost" size="icon"><Settings /></Button>
            <Button variant="ghost" size="icon"><MoreVertical /></Button>

          </div>
        </SidebarHeader>
        <SidebarContent className="p-4 lg:p-6 bg-background">
          <AnimatePresence mode="wait">
            <motion.div
              key={typeof activeView === 'string' ? activeView : activeView.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeView === "fav-parts" ? (
                <FavPartsList favParts={favParts} mediaFiles={mediaFiles} onSelectMedia={setSelectedMedia}/>
              ) : (
                <MediaGrid
                  mediaFiles={filteredMedia}
                  layout={layout}
                  onSelectMedia={setSelectedMedia}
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
            onClose={() => setSelectedMedia(null)}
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
    </SidebarProvider>
  );
}
