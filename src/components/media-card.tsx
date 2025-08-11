
"use client";

import Image from "next/image";
import * as React from "react";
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
  HardDrive,
  Folder,
  Edit2,
  Trash2,
  Share2,
  Clock
} from "lucide-react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "./ui/dropdown-menu";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";

interface MediaCardProps {
  media: MediaFile;
  layout?: "grid" | "list";
  settings: AppSettings;
  onSelectMedia: (media: MediaFile) => void;
  onToggleFavorite: (id: string, e?: React.MouseEvent) => void;
  onSuggestCategory: (media: MediaFile) => void;
  onRatingChange: (id: string, rating: number, e?: React.MouseEvent) => void;
  onTitleChange: (id: string, newTitle: string) => void;
  onDeleteFile: (id: string) => void;
  isSelectionMode: boolean;
  selectedFileIds: Set<string>;
  onToggleSelection: (id: string) => void;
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

const formatDuration = (seconds?: number) => {
    if (seconds === undefined) return '';
    return new Date(seconds * 1000).toISOString().substr(14, 5);
}

const MediaCardComponent = ({
  media,
  layout = "grid",
  settings,
  onSelectMedia,
  onToggleFavorite,
  onRatingChange,
  onTitleChange,
  onDeleteFile,
  isSelectionMode,
  selectedFileIds,
  onToggleSelection
}: MediaCardProps) => {
  const { id, type, title, isFavorite, category, rating = 0 } = media;
  const [isEditingTitle, setIsEditingTitle] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState(title);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSelect = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('[data-no-select="true"]')) {
      return;
    }
    if (isSelectionMode) {
      onToggleSelection(id);
    } else {
      onSelectMedia(media);
    }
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

  React.useEffect(() => {
    if (isEditingTitle && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingTitle]);

  const handleTitleBlur = () => {
    if (newTitle.trim() && newTitle !== title) {
      onTitleChange(id, newTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleTitleBlur();
    }
    if (e.key === 'Escape') {
      setNewTitle(title);
      setIsEditingTitle(false);
    }
  };


  const resolutionInfo = getResolutionTier(media.metadata.resolution);
  const isSelected = selectedFileIds.has(id);
  
  const cardContent = (
    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => onToggleFavorite(id)}>
            <Heart className={cn("mr-2 h-4 w-4", isFavorite && "fill-current text-red-500")}/>
            <span>{isFavorite ? 'Unfavorite' : 'Favorite'}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setIsEditingTitle(true)}><Edit2 className="mr-2 h-4 w-4"/>Rename</DropdownMenuItem>
        <DropdownMenuItem><Share2 className="mr-2 h-4 w-4"/>Share</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onDeleteFile(id)} className="text-destructive focus:text-destructive">
            <Trash2 className="mr-2 h-4 w-4"/>
            <span>Delete</span>
        </DropdownMenuItem>
    </DropdownMenuContent>
  );

  if (layout === 'list') {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div
                    onContextMenu={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).click(); }}
                    onClick={handleSelect}
                    className={cn(
                        "flex items-center p-2 rounded-lg hover:bg-accent cursor-pointer transition-colors w-full",
                        isSelected && 'bg-primary/20 ring-1 ring-primary'
                    )}
                >
                    {isSelectionMode && (
                         <div className="p-2" data-no-select>
                            <Checkbox checked={isSelected} className="h-5 w-5"/>
                        </div>
                    )}
                    <div className="w-16 h-10 bg-muted rounded-md overflow-hidden flex-shrink-0 mr-4 relative">
                         <Image
                            src={imageSrc}
                            alt={title}
                            fill
                            className={cn(
                               'object-cover',
                               settings.thumbnailFit === 'contain' && 'object-contain'
                            )}
                            unoptimized={isBlobUrl}
                          />
                          {type === 'video' && <Video className="absolute bottom-1 right-1 h-3 w-3 text-white/80"/>}
                          {type === 'image' && <ImageIcon className="absolute bottom-1 right-1 h-3 w-3 text-white/80"/>}
                    </div>
                    <div className="flex-grow overflow-hidden">
                         <p className="font-medium truncate">{title}</p>
                         <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{(media.metadata.size / 1024 / 1024).toFixed(2)} MB</span>
                            {media.metadata.duration && <span>{formatDuration(media.metadata.duration)}</span>}
                            {media.metadata.resolution && <span>{media.metadata.resolution}</span>}
                         </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                        {isFavorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                        {media.tags.slice(0, 2).map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs font-normal">{tag}</Badge>
                        ))}
                    </div>
                </div>
            </DropdownMenuTrigger>
            {cardContent}
        </DropdownMenu>
    )
  }

  return (
    <DropdownMenu>
    <Card
      onClick={handleSelect}
      onContextMenu={(e) => { e.preventDefault(); (e.currentTarget.querySelector('[data-context-menu-trigger]') as HTMLElement)?.click(); }}
      className={cn(
        "overflow-hidden h-full flex flex-col group bg-card transition-all",
        !isSelectionMode && settings.enableAnimations && [hoverEffectClasses[settings.hoverEffect], animationSpeedClass],
        cardStyleClasses[settings.cardStyle],
        isSelectionMode ? 'cursor-pointer' : 'cursor-pointer',
        isSelected && 'ring-2 ring-primary border-primary'
      )}
    >
      <div className="relative">
        <div className="aspect-video relative overflow-hidden rounded-t-lg">
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              'object-cover',
              !isSelectionMode && settings.enableAnimations && 'transition-transform',
              animationSpeedClass,
               !isSelectionMode && settings.hoverEffect === 'scale' && 'group-hover:scale-110',
               settings.thumbnailFit === 'contain' && 'object-contain',
               isSelectionMode && 'opacity-60'
            )}
            data-ai-hint="media thumbnail"
            unoptimized={isBlobUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70 group-hover:opacity-100" />
            
          {isSelectionMode ? (
             <div className="absolute top-2 left-2" data-no-select>
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggleSelection(id)}
                className="h-5 w-5 bg-background border-primary"
              />
            </div>
          ) : (
            <>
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
          
           <div className="absolute bottom-2 left-2 space-x-2" data-no-select="true">
             {settings.showDuration && media.metadata.duration && (
                <Badge variant="secondary" className="bg-black/50 text-white border-none text-xs font-mono">
                  {formatDuration(media.metadata.duration)}
                </Badge>
             )}
             {settings.showResolution && media.metadata.resolution && (
                <Badge variant="secondary" className={cn("border-none text-xs font-mono", resolutionInfo.class)}>
                    {resolutionInfo.tier}
                </Badge>
             )}
           </div>
          
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" data-no-select>
                <Button size="icon" className="rounded-full w-14 h-14 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30" onClick={(e) => {e.stopPropagation(); onSelectMedia(media)}}>
                    {type === 'image' ? <Eye className="w-7 h-7 text-white" /> : <Play className="w-7 h-7 fill-white"/>}
                </Button>
            </div>
            </>
          )}

        </div>
      </div>
      <CardContent className="p-3 flex-grow flex flex-col">
          <div className="flex justify-between items-start gap-2">
            {isEditingTitle ? (
              <Input
                ref={inputRef}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={handleTitleKeyDown}
                className="h-7 text-sm p-1 -m-1"
                data-no-select
              />
            ) : (
              <CardTitle className="text-sm font-medium leading-tight truncate flex-grow" onDoubleClick={() => setIsEditingTitle(true)}>
                  {title}
              </CardTitle>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-no-select="true" className="h-6 w-6 flex-shrink-0 text-muted-foreground hover:text-foreground" data-context-menu-trigger>
                  <MoreVertical className="h-4 w-4"/>
                </Button>
              </DropdownMenuTrigger>
              {cardContent}
            </DropdownMenu>

          </div>
          {settings.showRating && (
            <div className="flex items-center gap-0.5 mt-1" data-no-select="true">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  className={cn(
                    "w-4 h-4 cursor-pointer text-muted-foreground hover:text-yellow-400 transition-colors",
                    rating >= star && "text-yellow-500 fill-yellow-500"
                  )}
                  onClick={(e) => onRatingChange(id, star, e)}
                />
              ))}
            </div>
          )}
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
            <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                {media.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal border-muted-foreground/50">{tag}</Badge>
                ))}
            </div>
          )}
      </CardContent>
    </Card>
    </DropdownMenu>
  );
};

export const MediaCard = React.memo(MediaCardComponent);
