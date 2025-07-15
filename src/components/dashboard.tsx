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
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { mediaFiles as initialMedia, categories as initialCategories, favParts as initialFavParts } from "@/lib/mock-data";
import type { MediaFile, Category, FavPart } from "@/types";

import { MediaGrid } from "./media-grid";
import { FavPartsList } from "./fav-parts-list";
import { VideoPlayer } from "./video-player";
import { ImageViewer } from "./image-viewer";
import { CategorySuggestion } from "./category-suggestion";

type View = "dashboard" | "favorites" | "fav-parts" | "scenes" | Category | 'search';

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
      const newMedia: MediaFile = {
        id: `local-${Date.now()}-${file.name}`,
        type: fileType,
        title: file.name,
        url: URL.createObjectURL(file),
        thumbnailUrl: fileType !== 'audio' ? URL.createObjectURL(file) : undefined,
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
    if (activeView === "dashboard") return "Dashboard";
    if (activeView === "favorites") return "Favorites";
    if (activeView === "fav-parts") return "Favorite Parts";
    if (activeView === "scenes") return "Scenes";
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
      />
      <SidebarInset>
        <SidebarHeader className="h-14 flex flex-row items-center justify-between border-b px-4 lg:px-6">
          <h1 className="text-xl font-headline font-semibold">{getHeaderTitle()}</h1>
          <div className="flex items-center gap-2">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search by name, tag..." className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px]" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[120px]">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="audio">Audio</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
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
            <div className="hidden md:flex items-center gap-1 rounded-md bg-muted p-1">
                <Button variant={layout === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setLayout('grid')}>
                    <LayoutGrid className="h-4 w-4"/>
                </Button>
                <Button variant={layout === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setLayout('list')}>
                    <List className="h-4 w-4"/>
                </Button>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="p-4 lg:p-6">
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
              ) : activeView === "scenes" ? (
                 <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <h2 className="text-2xl font-semibold">Scenes Coming Soon</h2>
                    <p>This section will contain scenes from your media.</p>
                </div>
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
