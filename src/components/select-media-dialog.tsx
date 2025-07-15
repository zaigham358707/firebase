
"use client";

import * as React from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Video } from "lucide-react";
import type { MediaFile } from "@/types";

interface SelectMediaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mediaFiles: MediaFile[];
  onSelectMedia: (media: MediaFile) => void;
}

export function SelectMediaDialog({
  isOpen,
  onClose,
  mediaFiles,
  onSelectMedia,
}: SelectMediaDialogProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredMedia = React.useMemo(() => {
    return mediaFiles.filter(
      (file) =>
        file.type === "video" &&
        file.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [mediaFiles, searchQuery]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Select a Video</DialogTitle>
          <DialogDescription>
            Choose a video from your library to add to the grid.
          </DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search videos..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <ScrollArea className="flex-grow border rounded-md">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
            {filteredMedia.map((media) => (
              <Card
                key={media.id}
                className="overflow-hidden cursor-pointer hover:border-primary"
                onClick={() => onSelectMedia(media)}
              >
                <div className="relative aspect-video">
                  <Image
                    src={media.thumbnailUrl || "https://placehold.co/600x400.png"}
                    alt={media.title}
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="video thumbnail"
                  />
                   <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <Video className="w-8 h-8 text-white/80"/>
                   </div>
                </div>
                <CardContent className="p-2">
                  <p className="text-xs font-medium truncate" title={media.title}>{media.title}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
