
"use client";

import Image from "next/image";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MediaFile, AppSettings } from "@/types";
import {
  MoreVertical,
  Video,
  ImageIcon,
  Music,
  Heart,
  Play,
  Eye,
  FileText,
  Archive,
  Star,
  Tag,
  Calendar,
  Scaling,
  Clapperboard,
  HardDrive
} from "lucide-react";
import { Button } from "./ui/button";

interface MediaCardProps {
  media: MediaFile;
  layout?: "grid" | "list";
  settings: AppSettings;
  onSelectMedia: (media: MediaFile) => void;
  onToggleFavorite: (id: string) => void;
  onSuggestCategory: (media: MediaFile) => void;
}

export function MediaCard({
  media,
  layout = "grid",
  settings,
  onSelectMedia,
  onToggleFavorite,
}: MediaCardProps) {
  const { id, type, title, isFavorite, category } = media;

  const handleSelect = (e: React.MouseEvent) => {
    if (!(e.target instanceof Element && e.target.closest('[data-no-select="true"]'))) {
        onSelectMedia(media);
    }
  }

  const imageSrc = media.thumbnailUrl || 'https://placehold.co/600x400.png';
  const isBlobUrl = imageSrc.startsWith('blob:');
  const isPlaceholder = imageSrc.includes('placehold.co');

  const cardStyleClasses = {
    default: 'shadow-md hover:shadow-xl border-transparent hover:border-primary',
    flat: 'shadow-none border',
    minimal: 'shadow-none border-none rounded-none',
  };

  const hoverEffectClasses = {
    none: '',
    glow: 'transition-all duration-300',
    scale: 'transition-transform duration-300 group-hover:scale-105',
  }

  const animationSpeedClass = {
    fast: 'duration-150',
    normal: 'duration-300',
    slow: 'duration-500',
  }[settings.animationSpeed];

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
      className={cn(
        "overflow-hidden h-full flex flex-col group bg-card",
        settings.enableAnimations && [hoverEffectClasses[settings.hoverEffect], animationSpeedClass],
        cardStyleClasses[settings.cardStyle],
        'cursor-pointer'
      )}
    >
      <div className="relative">
        <div className="aspect-video relative overflow-hidden rounded-t-lg">
          <Image
            src={imageSrc}
            alt={title}
            layout="fill"
            objectFit={isPlaceholder ? 'contain' : settings.thumbnailFit}
            className={cn(
              settings.enableAnimations && 'transition-transform',
              animationSpeedClass,
               settings.hoverEffect === 'scale' && 'group-hover:scale-110'
            )}
            data-ai-hint="media thumbnail"
            unoptimized={isBlobUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70 group-hover:opacity-100" />
            
          {settings.showFavoriteIcon && (
            <div className="absolute top-2 right-2 flex gap-2" data-no-select="true">
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(id); }}
                className={cn("bg-black/50 hover:bg-black/70 text-white rounded-full h-7 w-7", isFavorite && "text-red-500")}
              >
                <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
              </Button>
            </div>
          )}
          
          <div className="absolute top-2 left-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs">
                {type === 'video' && <Video className="w-3 h-3 mr-1.5"/>}
                {type === 'image' && <ImageIcon className="w-3 h-3 mr-1.5"/>}
                {type === 'audio' && <Music className="w-3 h-3 mr-1.5"/>}
                {type === 'document' && <FileText className="w-3 h-3 mr-1.5"/>}
                {type === 'archive' && <Archive className="w-3 h-3 mr-1.5"/>}
                {type.toUpperCase()}
              </Badge>
          </div>
          
          {settings.showDuration && media.metadata.duration && (
             <div className="absolute bottom-2 right-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs font-mono">
                {new Date(media.metadata.duration * 1000).toISOString().substr(14, 5)}
              </Badge>
            </div>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" data-no-select>
              <Button size="icon" className="rounded-full w-14 h-14 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30" onClick={(e) => {e.stopPropagation(); onSelectMedia(media)}}>
                  {type === 'image' ? <Eye className="w-7 h-7 text-white" /> : <Play className="w-7 h-7 fill-white"/>}
              </Button>
          </div>

        </div>
      </div>
      <CardContent className="p-3 flex-grow flex flex-col">
          <CardTitle className="text-sm font-medium leading-tight truncate">
              {title}
          </CardTitle>
          <div className="flex-grow mt-1.5 space-y-1.5 text-xs text-muted-foreground">
            {settings.showCategory && category !== 'Uncategorized' && (
                <div className="flex items-center gap-1.5">
                    <Folder className="w-3 h-3"/> <span>{category}</span>
                </div>
            )}
            {settings.showSize && (
                <div className="flex items-center gap-1.5">
                    <HardDrive className="w-3 h-3"/> <span>{(media.metadata.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
            )}
            {settings.showDate && (
                <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3"/> <span>{media.metadata.createdAt.split('T')[0]}</span>
                </div>
            )}
             {settings.showResolution && media.metadata.resolution && (
                <div className="flex items-center gap-1.5">
                    <Scaling className="w-3 h-3"/> <span>{media.metadata.resolution}</span>
                </div>
            )}
          </div>
          {settings.showTags && media.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
                {media.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal border-muted-foreground/50">{tag}</Badge>
                ))}
            </div>
          )}
      </CardContent>
    </Card>
  );
}

    