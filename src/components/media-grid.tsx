"use client";

import { motion } from "framer-motion";
import { MediaCard } from "./media-card";
import type { MediaFile } from "@/types";
import { cn } from "@/lib/utils";
import { Frown } from "lucide-react";

interface MediaGridProps {
  mediaFiles: MediaFile[];
  layout?: "grid" | "list";
  onSelectMedia: (media: MediaFile) => void;
  onToggleFavorite: (id: string) => void;
  onSuggestCategory: (media: MediaFile) => void;
}

export function MediaGrid({
  mediaFiles,
  layout = "grid",
  onSelectMedia,
  onToggleFavorite,
  onSuggestCategory,
}: MediaGridProps) {
  if (mediaFiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <Frown className="w-16 h-16 mb-4" />
        <h2 className="text-2xl font-semibold">No media found</h2>
        <p>Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "transition-all duration-300",
        layout === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          : "flex flex-col gap-4"
      )}
    >
      {mediaFiles.map((media, index) => (
        <motion.div
          key={media.id}
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <MediaCard
            media={media}
            layout={layout}
            onSelectMedia={onSelectMedia}
            onToggleFavorite={onToggleFavorite}
            onSuggestCategory={onSuggestCategory}
          />
        </motion.div>
      ))}
    </div>
  );
}
