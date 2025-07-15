
"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, Video, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types";
import { SelectMediaDialog } from "./select-media-dialog";

type GridType = "1x1" | "2x1" | "1x2" | "2x2" | "3x2";

const gridLayouts: Record<GridType, { rows: number; cols: number; count: number }> = {
  "1x1": { rows: 1, cols: 1, count: 1 },
  "1x2": { rows: 1, cols: 2, count: 2 },
  "2x1": { rows: 2, cols: 1, count: 2 },
  "2x2": { rows: 2, cols: 2, count: 4 },
  "3x2": { rows: 3, cols: 2, count: 6 },
};

export function GridPlayer({ mediaFiles }: { mediaFiles: MediaFile[] }) {
  const [gridType, setGridType] = React.useState<GridType>("2x2");
  const [gridMedia, setGridMedia] = React.useState<(MediaFile | null)[]>(
    Array(gridLayouts["2x2"].count).fill(null)
  );
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<number | null>(null);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);

  React.useEffect(() => {
    const newCount = gridLayouts[gridType].count;
    setGridMedia((prev) => {
      const newGrid = Array(newCount).fill(null);
      for (let i = 0; i < Math.min(prev.length, newCount); i++) {
        newGrid[i] = prev[i];
      }
      return newGrid;
    });
    videoRefs.current = videoRefs.current.slice(0, newCount);
  }, [gridType]);

  const handleSelectMedia = (media: MediaFile) => {
    if (activeSlot !== null) {
      setGridMedia((prev) => {
        const newGrid = [...prev];
        newGrid[activeSlot] = media;
        return newGrid;
      });
      setActiveSlot(null);
      setIsDialogOpen(false);
    }
  };
  
  const handleOpenDialog = (index: number) => {
    setActiveSlot(index);
    setIsDialogOpen(true);
  };

  const handleClearSlot = (index: number) => {
    setGridMedia(prev => {
        const newGrid = [...prev];
        newGrid[index] = null;
        return newGrid;
    })
  }

  const handlePlayAll = () => {
    videoRefs.current.forEach(video => video?.play());
  };

  const handlePauseAll = () => {
    videoRefs.current.forEach(video => video?.pause());
  };
  
  const { rows, cols } = gridLayouts[gridType];
  const gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  const gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center justify-between p-1 rounded-lg bg-card border">
        <div className="flex items-center gap-4">
            <span className="text-sm font-medium ml-2">Grid Layout:</span>
            <Select value={gridType} onValueChange={(v) => setGridType(v as GridType)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Select Grid" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(gridLayouts).map((layout) => (
                  <SelectItem key={layout} value={layout}>
                    {layout}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handlePlayAll} variant="secondary">
            <Play className="mr-2 h-4 w-4" /> Play All
          </Button>
          <Button onClick={handlePauseAll} variant="secondary">
            <Pause className="mr-2 h-4 w-4" /> Pause All
          </Button>
        </div>
      </div>
      <div
        className="grid flex-grow gap-2"
        style={{ gridTemplateColumns, gridTemplateRows }}
      >
        {gridMedia.map((media, index) => (
          <Card key={index} className="flex items-center justify-center relative overflow-hidden bg-muted/40">
            {media ? (
              <div className="w-full h-full relative group">
                <video
                  ref={el => videoRefs.current[index] = el}
                  src={media.url}
                  className="w-full h-full object-contain"
                  controls
                  muted
                  loop
                />
                <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleClearSlot(index)}
                >
                    <X className="h-4 w-4"/>
                </Button>
              </div>
            ) : (
              <Button variant="outline" onClick={() => handleOpenDialog(index)}>
                <Video className="mr-2 h-4 w-4" />
                Select Video
              </Button>
            )}
          </Card>
        ))}
      </div>
      <SelectMediaDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        mediaFiles={mediaFiles}
        onSelectMedia={handleSelectMedia}
      />
    </div>
  );
}
