"use client";

import Image from "next/image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types";
import {
  Star,
  MoreVertical,
  Video,
  ImageIcon,
  Music,
  Lightbulb,
} from "lucide-react";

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
  onSuggestCategory,
}: MediaCardProps) {
  const { id, type, title, thumbnailUrl, tags, isFavorite } = media;

  const MediaIcon = {
    video: Video,
    image: ImageIcon,
    audio: Music,
  }[type];

  const handleSelect = (e: React.MouseEvent) => {
    if (!(e.target instanceof Element && e.target.closest('[data-no-select="true"]'))) {
        onSelectMedia(media);
    }
  }

  // Use a placeholder if thumbnailUrl is not available
  const imageSrc = thumbnailUrl || 'https://placehold.co/600x400.png';
  const isBlobUrl = imageSrc.startsWith('blob:');

  if (layout === 'list') {
    return (
        <div onClick={handleSelect} className="flex items-center p-2 rounded-lg hover:bg-muted cursor-pointer transition-colors">
            <div className="relative w-24 h-16 flex-shrink-0 mr-4">
                <Image
                    src={imageSrc}
                    alt={title}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-md"
                    data-ai-hint="media thumbnail"
                    unoptimized={isBlobUrl}
                />
            </div>
            <div className="flex-grow">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{media.category}</p>
            </div>
            <div className="flex items-center gap-2" data-no-select>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onToggleFavorite(id)}
                    className={cn(isFavorite && "text-yellow-400 hover:text-yellow-500")}
                    >
                    <Star className={cn(isFavorite && "fill-current")} />
                </Button>
                <MediaActions media={media} onSuggestCategory={onSuggestCategory} />
            </div>
        </div>
    )
  }

  return (
    <Card
      onClick={handleSelect}
      className="overflow-hidden h-full flex flex-col group transition-all duration-300 hover:shadow-lg hover:border-primary cursor-pointer"
    >
      <CardHeader className="p-0 relative">
        <div className="aspect-video relative">
          <Image
            src={imageSrc}
            alt={title}
            layout="fill"
            objectFit="cover"
            className="transition-transform duration-300 group-hover:scale-105"
            data-ai-hint="media thumbnail"
            unoptimized={isBlobUrl}
          />
          <div className="absolute top-2 right-2 flex gap-2" data-no-select="true">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onToggleFavorite(id)}
              className={cn("bg-black/50 hover:bg-black/70 text-white rounded-full h-8 w-8", isFavorite && "text-yellow-400 hover:text-yellow-500")}
            >
              <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-base font-semibold leading-tight mb-1">
                    {title}
                </CardTitle>
            </div>
            <div data-no-select="true">
                <MediaActions media={media} onSuggestCategory={onSuggestCategory} />
            </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MediaIcon className="w-4 h-4" />
          <span className="text-xs">{type}</span>
          <span className="text-xs">&#8226;</span>
          <span className="text-xs">{media.category}</span>
        </div>
      </CardFooter>
    </Card>
  );
}


function MediaActions({ media, onSuggestCategory }: { media: MediaFile, onSuggestCategory: (media: MediaFile) => void }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onSuggestCategory(media)}>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    <span>Suggest Category</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
