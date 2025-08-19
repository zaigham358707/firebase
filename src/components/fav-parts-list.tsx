
"use client";

import type { FavPart, MediaFile, AppSettings } from "@/types";
import { ClipCard } from "./clip-card";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

interface FavPartsListProps {
  favParts: FavPart[];
  mediaFiles: MediaFile[];
  onPlayClip: (clip: FavPart) => void;
  onDeleteClip: (clipId: string) => void;
  settings: AppSettings;
}

export function FavPartsList({ favParts, mediaFiles, onPlayClip, onDeleteClip, settings }: FavPartsListProps) {
  if (favParts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground gap-4">
        <div className="p-6 rounded-full bg-muted">
          <Film className="w-16 h-16" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold">No Favorite Clips Yet</h2>
          <p>Mark clips in the video player to save them here.</p>
        </div>
      </div>
    );
  }
  
  const getMediaForPart = (part: FavPart) => mediaFiles.find(m => m.id === part.mediaId);

  const gridClasses = {
    small: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
    medium: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
    large: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    extralarge: "grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3",
  }

  return (
    <div className={cn("grid gap-6", gridClasses[settings.cardSize])}>
      {favParts.map((part) => {
        const media = getMediaForPart(part);
        if (!media) return null;
        
        return (
          <ClipCard
            key={part.id}
            clip={part}
            media={media}
            settings={settings}
            onPlayClip={onPlayClip}
            onDeleteClip={onDeleteClip}
          />
        );
      })}
    </div>
  );
}
