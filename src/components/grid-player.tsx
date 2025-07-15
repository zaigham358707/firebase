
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
import { Card } from "@/components/ui/card";
import { Play, Pause, Video, X, RotateCcw, Volume2, VolumeX, Grid, Layers } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types";
import { SelectMediaDialog } from "./select-media-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

type GridType = "1x1" | "2x1" | "1x2" | "2x2" | "3x2";

const gridLayouts: Record<GridType, { rows: number; cols: number; count: number }> = {
  "1x1": { rows: 1, cols: 1, count: 1 },
  "1x2": { rows: 1, cols: 2, count: 2 },
  "2x1": { rows: 2, cols: 1, count: 2 },
  "2x2": { rows: 2, cols: 2, count: 4 },
  "3x2": { rows: 3, cols: 2, count: 6 },
};

interface GridCellState {
    media: MediaFile | null;
    isPlaying: boolean;
    progress: number;
    duration: number;
}

export function GridPlayer({ mediaFiles }: { mediaFiles: MediaFile[] }) {
  const [gridType, setGridType] = React.useState<GridType>("2x2");
  const [gridState, setGridState] = React.useState<GridCellState[]>([]);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<number | null>(null);
  const [soloAudioSlot, setSoloAudioSlot] = React.useState<number | null>(null);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const animationFrameRefs = React.useRef<number[]>([]);

  const updateGridState = (index: number, updates: Partial<GridCellState>) => {
    setGridState(prev => {
        const newState = [...prev];
        if (newState[index]) {
            newState[index] = { ...newState[index], ...updates };
        }
        return newState;
    });
  };

  React.useEffect(() => {
    const newCount = gridLayouts[gridType].count;
    setGridState(prev => {
      const newGrid: GridCellState[] = Array(newCount).fill(null).map(() => ({
          media: null,
          isPlaying: false,
          progress: 0,
          duration: 0,
      }));
      for (let i = 0; i < Math.min(prev.length, newCount); i++) {
        newGrid[i] = prev[i];
      }
      return newGrid;
    });
    videoRefs.current = videoRefs.current.slice(0, newCount);
  }, [gridType]);

  const handleSelectMedia = (media: MediaFile) => {
    if (activeSlot !== null) {
      updateGridState(activeSlot, { media, progress: 0, duration: 0, isPlaying: false });
      setActiveSlot(null);
      setIsDialogOpen(false);
    }
  };
  
  const handleOpenDialog = (index: number) => {
    setActiveSlot(index);
    setIsDialogOpen(true);
  };

  const handleClearSlot = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { media: null, progress: 0, duration: 0, isPlaying: false });
    if (soloAudioSlot === index) {
        setSoloAudioSlot(null);
    }
  }

  const handlePlayPauseAll = (play: boolean) => {
    gridState.forEach((cell, index) => {
        if (cell.media) {
            const video = videoRefs.current[index];
            if (video) {
                play ? video.play() : video.pause();
                updateGridState(index, { isPlaying: play });
            }
        }
    });
  };
  
  const handleSyncAll = () => {
    videoRefs.current.forEach(video => {
        if (video) video.currentTime = 0;
    });
  };

  const handleClearAll = () => {
     setGridState(Array(gridLayouts[gridType].count).fill(null).map(() => ({
          media: null, isPlaying: false, progress: 0, duration: 0
     })));
     setSoloAudioSlot(null);
  };
  
  const toggleSoloAudio = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSoloAudioSlot(prev => prev === index ? null : index);
  }

  const toggleIndividualPlay = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRefs.current[index];
    if (video) {
        const shouldPlay = !gridState[index].isPlaying;
        shouldPlay ? video.play() : video.pause();
    }
  }

  const { rows, cols } = gridLayouts[gridType];
  const gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  const gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

  React.useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video) {
        const isMuted = soloAudioSlot !== null && soloAudioSlot !== index;
        video.muted = isMuted;
      }
    });
  }, [soloAudioSlot, gridState]);

  return (
    <TooltipProvider>
    <div className="flex flex-col h-full gap-4">
        <Card className="flex items-center justify-between p-2">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <Grid className="w-4 h-4 text-muted-foreground ml-2"/>
                    <Select value={gridType} onValueChange={(v) => setGridType(v as GridType)}>
                    <SelectTrigger className="w-[100px] h-9">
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
            </div>
            <div className="flex items-center gap-2">
                <Button onClick={() => handlePlayPauseAll(true)} variant="secondary" size="sm">
                    <Play className="mr-2 h-4 w-4" /> Play All
                </Button>
                <Button onClick={() => handlePlayPauseAll(false)} variant="secondary" size="sm">
                    <Pause className="mr-2 h-4 w-4" /> Pause All
                </Button>
                 <Button onClick={handleSyncAll} variant="secondary" size="sm">
                    <RotateCcw className="mr-2 h-4 w-4" /> Sync
                </Button>
            </div>
             <div className="flex items-center gap-2">
                <Button onClick={handleClearAll} variant="destructive" size="sm">
                    <X className="mr-2 h-4 w-4" /> Clear All
                </Button>
            </div>
        </Card>

        <div
            className="grid flex-grow gap-2"
            style={{ gridTemplateColumns, gridTemplateRows }}
        >
            {gridState.map(({media, isPlaying, progress, duration}, index) => (
            <Card key={index} className="flex items-center justify-center relative overflow-hidden bg-muted/40 group/cell">
                {media ? (
                <div className="w-full h-full relative" onClick={(e) => toggleIndividualPlay(index, e)}>
                    <video
                        ref={el => {
                            videoRefs.current[index] = el;
                            if (el && !animationFrameRefs.current[index]) {
                                el.onloadedmetadata = () => updateGridState(index, { duration: el.duration });
                                el.onplay = () => updateGridState(index, { isPlaying: true });
                                el.onpause = () => updateGridState(index, { isPlaying: false });
                                
                                const onTimeUpdate = () => {
                                    if(el) updateGridState(index, { progress: el.currentTime });
                                    animationFrameRefs.current[index] = requestAnimationFrame(onTimeUpdate);
                                }
                                onTimeUpdate();
                            }
                        }}
                        src={media.url}
                        className="w-full h-full object-cover"
                        loop
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none"/>
                    
                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className={cn("h-7 w-7", soloAudioSlot === index && "bg-primary text-primary-foreground hover:bg-primary/90")}
                                    onClick={(e) => toggleSoloAudio(index, e)}
                                >
                                    <Volume2 className="h-4 w-4"/>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Solo Audio</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                             <TooltipTrigger asChild>
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={(e) => handleClearSlot(index, e)}
                                >
                                    <X className="h-4 w-4"/>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Clear Slot</p>
                            </TooltipContent>
                        </Tooltip>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 flex flex-col gap-2 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                        <Slider value={[progress]} max={duration} step={0.1} className="h-1" onValueChange={(v) => {
                            const video = videoRefs.current[index];
                            if (video) video.currentTime = v[0];
                        }}/>
                        <div className="flex items-center justify-between pointer-events-auto">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={(e) => toggleIndividualPlay(index, e)}>
                                {isPlaying ? <Pause className="w-5 h-5 fill-white"/> : <Play className="w-5 h-5 fill-white"/>}
                            </Button>
                            <span className="text-xs text-white font-mono bg-black/50 px-1.5 py-0.5 rounded-sm">{new Date(progress * 1000).toISOString().substr(14, 5)} / {new Date(duration * 1000).toISOString().substr(14, 5)}</span>
                        </div>
                    </div>
                </div>
                ) : (
                <Button variant="outline" onClick={() => handleOpenDialog(index)} className="flex flex-col h-24 w-40 gap-2">
                    <Layers className="w-8 h-8 text-muted-foreground"/>
                    <span className="text-sm">Select Video</span>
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
    </TooltipProvider>
  );
}

    