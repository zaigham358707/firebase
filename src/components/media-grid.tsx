
"use client";

import { motion } from "framer-motion";
import { MediaCard } from "./media-card";
import type { MediaFile, AppSettings } from "@/types";
import { cn } from "@/lib/utils";
import { Frown } from "lucide-react";

interface MediaGridProps {
  mediaFiles: MediaFile[];
  layout?: "grid" | "list";
  settings: AppSettings;
  onSelectMedia: (media: MediaFile) => void;
  onToggleFavorite: (id: string) => void;
  onSuggestCategory: (media: MediaFile) => void;
}

export function MediaGrid({
  mediaFiles,
  layout = "grid",
  settings,
  onSelectMedia,
  onToggleFavorite,
  onSuggestCategory,
}: MediaGridProps) {
  if (mediaFiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <Frown className="w-16 h-16 mb-4" />
        <h2 className="text-2xl font-semibold">No media found</h2>
        <p>Try adjusting your filters or upload some new files.</p>
      </div>
    );
  }

  const gridClasses = {
    small: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
    medium: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
    large: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    extralarge: "grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3",
  }
  
  const animationSpeed = {
      fast: 0.1,
      normal: 0.3,
      slow: 0.6,
  }[settings.animationSpeed];

  return (
    <div
      className={cn(
        "transition-all duration-300",
        layout === "grid"
          ? `grid ${gridClasses[settings.cardSize]} gap-6`
          : "flex flex-col gap-4"
      )}
    >
      {mediaFiles.map((media, index) => (
        <motion.div
          key={media.id}
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: settings.enableAnimations ? animationSpeed : 0, delay: settings.enableAnimations ? index * 0.05 : 0 }}
        >
          <MediaCard
            media={media}
            layout={layout}
            settings={settings}
            onSelectMedia={onSelectMedia}
            onToggleFavorite={onToggleFavorite}
            onSuggestCategory={onSuggestCategory}
          />
        </motion.div>
      ))}
    </div>
  );
}

    