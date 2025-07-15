"use client";

import Image from "next/image";
import type { FavPart, MediaFile } from "@/types";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Play } from "lucide-react";

interface FavPartsListProps {
  favParts: FavPart[];
  mediaFiles: MediaFile[];
  onSelectMedia: (media: MediaFile) => void;
}

export function FavPartsList({ favParts, mediaFiles, onSelectMedia }: FavPartsListProps) {
  if (favParts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <h2 className="text-2xl font-semibold">No favorite parts yet</h2>
        <p>Mark clips in the video player to save them here.</p>
      </div>
    );
  }
  
  const getMediaForPart = (part: FavPart) => mediaFiles.find(m => m.id === part.mediaId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {favParts.map((part) => {
        const media = getMediaForPart(part);
        if (!media) return null;

        const imageSrc = media.thumbnailUrl || 'https://placehold.co/600x400.png';
        const isBlobUrl = imageSrc.startsWith('blob:');
        
        return (
          <Card key={part.id} className="group overflow-hidden">
            <CardHeader className="p-0 relative">
               <div className="aspect-video relative">
                    <Image
                        src={imageSrc}
                        alt={media.title}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint="video thumbnail"
                        unoptimized={isBlobUrl}
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button size="icon" className="rounded-full w-16 h-16" onClick={() => onSelectMedia(media)}>
                            <Play className="w-8 h-8 fill-background"/>
                         </Button>
                    </div>
               </div>
            </CardHeader>
            <CardContent className="p-4">
                <CardTitle className="text-lg">{part.title}</CardTitle>
                <CardDescription>From: {media.title}</CardDescription>
                <div className="text-sm text-muted-foreground mt-2">
                    {part.startTime.toFixed(0)}s - {part.endTime.toFixed(0)}s
                </div>
                 <div className="flex flex-wrap gap-2 mt-2">
                    {part.tags.map(tag => (
                        <span key={tag} className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full">{tag}</span>
                    ))}
                </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
