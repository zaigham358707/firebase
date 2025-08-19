
"use client";

import Image from "next/image";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MediaFile, AppSettings, FavPart } from "@/types";
import { Play, Film, Trash2 } from "lucide-react";
import { Button } from "./ui/button";

interface ClipCardProps {
  clip: FavPart;
  media: MediaFile;
  settings: AppSettings;
  onPlayClip: (clip: FavPart) => void;
  onDeleteClip: (clipId: string) => void;
}

const getResolutionTier = (resolution?: string) => {
    if (!resolution) return { tier: 'N/A', class: '' };
    const height = parseInt(resolution.split('x')[1]);
    if (isNaN(height)) return { tier: 'N/A', class: '' };
    if (height <= 144) return { tier: '144p', class: 'bg-red-900/70 border-red-700/70 text-red-200' };
    if (height <= 360) return { tier: '360p', class: 'bg-yellow-900/70 border-yellow-700/70 text-yellow-200' };
    if (height <= 480) return { tier: '480p', class: 'bg-yellow-800/70 border-yellow-600/70 text-yellow-100' };
    if (height <= 720) return { tier: '720p', class: 'bg-orange-700/80 border-orange-500/80 text-orange-100' };
    if (height <= 1080) return { tier: '1080p', class: 'bg-green-700/70 border-green-500/70 text-green-100' };
    if (height <= 1440) return { tier: '2K', class: 'bg-green-600/80 border-green-400/80 text-green-50' };
    if (height <= 2160) return { tier: '4K', class: 'bg-purple-800/80 border-purple-600/80 text-purple-100' };
    return { tier: '8K+', class: 'bg-pink-700/80 border-pink-500/80 text-pink-100' };
};

export function ClipCard({ clip, media, settings, onPlayClip, onDeleteClip }: ClipCardProps) {
  
  const handleSelect = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('[data-no-select="true"]')) {
      return;
    }
    onPlayClip(clip);
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteClip(clip.id);
  }

  const imageSrc = media.thumbnailUrl || 'https://placehold.co/600x400.png';
  const isBlobUrl = imageSrc.startsWith('blob:') || imageSrc.startsWith('data:');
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

  const resolutionInfo = getResolutionTier(media.metadata.resolution);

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
            alt={clip.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              'object-cover',
              settings.enableAnimations && 'transition-transform',
              animationSpeedClass,
               settings.hoverEffect === 'scale' && 'group-hover:scale-110',
               settings.thumbnailFit === 'contain' && 'object-contain'
            )}
            data-ai-hint="video thumbnail"
            unoptimized={isBlobUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70 group-hover:opacity-100" />
            
          <div className="absolute top-2 left-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs">
                <Film className="w-3 h-3 mr-1.5"/>
                CLIP
              </Badge>
          </div>

          <div className="absolute top-2 right-2 space-x-2" data-no-select="true">
            {media.metadata.resolution && (
              <Badge variant="secondary" className={cn("border-none text-xs font-mono", resolutionInfo.class)}>
                  {resolutionInfo.tier}
              </Badge>
            )}
           </div>
          
           <div className="absolute bottom-2 left-2 space-x-2" data-no-select="true">
              <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs font-mono">
                  {new Date(clip.startTime * 1000).toISOString().substr(14, 5)} - {new Date(clip.endTime * 1000).toISOString().substr(14, 5)}
              </Badge>
           </div>
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" data-no-select>
              <Button size="icon" className="rounded-full w-14 h-14 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30" onClick={(e) => {e.stopPropagation(); onPlayClip(clip)}}>
                  <Play className="w-7 h-7 fill-white"/>
              </Button>
          </div>

        </div>
      </div>
      <CardContent className="p-3 flex-grow flex flex-col">
          <div className="flex justify-between items-start gap-2">
            <CardTitle className="text-sm font-medium leading-tight truncate flex-grow" title={clip.title}>
                {clip.title}
            </CardTitle>
             <Button variant="ghost" size="icon" data-no-select="true" className="h-6 w-6 flex-shrink-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100" onClick={handleDelete}>
                <Trash2 className="h-4 w-4"/>
            </Button>
          </div>
           <CardDescription className="text-xs truncate" title={`From: ${media.title}`}>From: {media.title}</CardDescription>
          
          {clip.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                {clip.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal border-muted-foreground/50">{tag}</Badge>
                ))}
            </div>
          )}
      </CardContent>
    </Card>
  );
}
