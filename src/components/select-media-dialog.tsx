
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Video, Webcam } from "lucide-react";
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
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    // Check for camera permission status without prompting
    if (navigator.permissions) {
        navigator.permissions.query({ name: 'camera' as PermissionName }).then(permissionStatus => {
            setHasCameraPermission(permissionStatus.state !== 'denied');
            permissionStatus.onchange = () => {
                 setHasCameraPermission(permissionStatus.state !== 'denied');
            }
        });
    } else {
        setHasCameraPermission(null); // Permissions API not supported
    }
  }, [isOpen]);

  const handleSelectWebcam = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const videoTrack = stream.getVideoTracks()[0];
        const settings = videoTrack.getSettings();

        const webcamMedia: MediaFile = {
            id: `webcam-${Date.now()}`,
            type: 'video',
            title: 'Webcam',
            url: URL.createObjectURL(stream),
            thumbnailUrl: '', 
            category: 'Live',
            tags: ['webcam', 'live'],
            isFavorite: false,
            metadata: {
                size: 0,
                createdAt: new Date().toISOString(),
                resolution: `${settings.width}x${settings.height}`,
                duration: Infinity,
            }
        };
        onSelectMedia(webcamMedia);

    } catch (err) {
        console.error("Webcam access denied:", err);
    }
  }

  const filteredMedia = React.useMemo(() => {
    return mediaFiles.filter(
      (file) =>
        file.type === "video" &&
        file.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [mediaFiles, searchQuery]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Select a Video Source</DialogTitle>
          <DialogDescription>
            Choose a video from your library, or use a live webcam feed.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search videos..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {hasCameraPermission !== false && (
              <Button variant="outline" onClick={handleSelectWebcam}>
                <Webcam className="w-4 h-4 mr-2"/>
                Use Webcam
              </Button>
            )}
        </div>
        <ScrollArea className="flex-grow border rounded-md mt-2">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
            {filteredMedia.map((media) => (
              <Card
                key={media.id}
                className="overflow-hidden cursor-pointer hover:border-primary group"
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
                   <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Video className="w-8 h-8 text-white/80"/>
                   </div>
                   {media.metadata.duration && (
                    <div className="absolute bottom-1 right-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded-sm font-mono">
                        {new Date(media.metadata.duration * 1000).toISOString().substr(14, 5)}
                    </div>
                   )}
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
