
"use client";

import Image from "next/image";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types";
import {
  MoreVertical,
  Video,
  ImageIcon,
  Music,
  Heart,
  Play,
  Eye
} from "lucide-react";
import { Button } from "./ui/button";

interface MediaCardProps {
  media: MediaFile;
  layout?: "grid" | "list";
  onSelectMedia: (media: MediaFile) => void;
  onToggleFavorite: (id: string) => void;
  onSuggestCategory: (media: MediaFile) => void;
}

export function MediaCard({
  media,
  layout = "grid",
  onSelectMedia,
  onToggleFavorite,
}: MediaCardProps) {
  const { id, type, title, isFavorite } = media;

  const handleSelect = (e: React.MouseEvent) => {
    if (!(e.target instanceof Element && e.target.closest('[data-no-select="true"]'))) {
        onSelectMedia(media);
    }
  }

  const imageSrc = media.thumbnailUrl || 'https://placehold.co/600x400.png';
  const isBlobUrl = imageSrc.startsWith('blob:');

  if (layout === 'list') {
    // List layout can be implemented here based on the new design if needed
    return (
        <div onClick={handleSelect} className="flex items-center p-2 rounded-lg hover:bg-accent cursor-pointer transition-colors">
            {/* ... List item JSX ... */}
        </div>
    )
  }

  return (
    <Card
      onClick={handleSelect}
      className="overflow-hidden h-full flex flex-col group transition-all duration-300 bg-card border-transparent hover:border-primary cursor-pointer shadow-none hover:shadow-xl"
    >
      <div className="relative">
        <div className="aspect-video relative overflow-hidden rounded-t-lg">
          <Image
            src={imageSrc}
            alt={title}
            layout="fill"
            objectFit="cover"
            className="transition-transform duration-300 group-hover:scale-105"
            data-ai-hint="media thumbnail"
            unoptimized={isBlobUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70 group-hover:opacity-100" />

          <div className="absolute top-2 right-2 flex gap-2" data-no-select="true">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onToggleFavorite(id)}
              className={cn("bg-black/50 hover:bg-black/70 text-white rounded-full h-7 w-7", isFavorite && "text-red-500")}
            >
              <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
            </Button>
          </div>
          
          <div className="absolute top-2 left-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs">
                {type === 'video' && <Video className="w-3 h-3 mr-1.5"/>}
                {type === 'image' && <ImageIcon className="w-3 h-3 mr-1.5"/>}
                {type === 'audio' && <Music className="w-3 h-3 mr-1.5"/>}
                {type.toUpperCase()}
              </Badge>
          </div>

          {media.metadata.duration && (
             <div className="absolute bottom-2 right-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs font-mono">
                {new Date(media.metadata.duration * 1000).toISOString().substr(14, 5)}
              </Badge>
            </div>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" data-no-select>
              <Button size="icon" className="rounded-full w-14 h-14 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30" onClick={() => onSelectMedia(media)}>
                  {type === 'image' ? <Eye className="w-7 h-7 text-white" /> : <Play className="w-7 h-7 fill-white"/>}
              </Button>
          </div>

        </div>
      </div>
      <CardContent className="p-3 flex-grow">
          <CardTitle className="text-sm font-medium leading-tight truncate">
              {title}
          </CardTitle>
          <div className="text-xs text-muted-foreground mt-1.5 flex items-center justify-between">
            <span>{(media.metadata.size / 1024 / 1024).toFixed(2)} MB</span>
            <span>{media.metadata.createdAt.split('T')[0]}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
              {media.tags.slice(0, 3).map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs font-normal border-muted-foreground/50">{tag}</Badge>
              ))}
          </div>
      </CardContent>
    </Card>
  );
}
