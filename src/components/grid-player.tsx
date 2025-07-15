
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
import { Play, Pause, Video, X, RotateCcw, Volume2, Volume1, VolumeX, Grid, Layers, Repeat } from "lucide-react";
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
    isMuted: boolean;
    isLooping: boolean;
}

const initialCellState: GridCellState = {
  media: null,
  isPlaying: false,
  progress: 0,
  duration: 0,
  isMuted: false,
  isLooping: false,
};

export function GridPlayer({ mediaFiles }: { mediaFiles: MediaFile[] }) {
  const [gridType, setGridType] = React.useState<GridType>("2x2");
  const [gridState, setGridState] = React.useState<GridCellState[]>([]);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<number | null>(null);
  const [soloAudioSlot, setSoloAudioSlot] = React.useState<number | null>(null);
  
  const [isMasterPlaying, setIsMasterPlaying] = React.useState(false);
  const [masterVolume, setMasterVolume] = React.useState(1);
  const [isGlobalMuted, setIsGlobalMuted] = React.useState(false);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const animationFrameRefs = React.useRef<Record<number, number>>({});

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
      const newGrid: GridCellState[] = Array(newCount).fill(null).map(() => ({...initialCellState}));
      for (let i = 0; i < Math.min(prev.length, newCount); i++) {
        newGrid[i] = prev[i];
      }
      return newGrid;
    });
    videoRefs.current = videoRefs.current.slice(0, newCount);
  }, [gridType]);

  const handleSelectMedia = (media: MediaFile) => {
    if (activeSlot !== null) {
      updateGridState(activeSlot, { ...initialCellState, media });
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
    updateGridState(index, {...initialCellState});
    if (videoRefs.current[index]) {
      videoRefs.current[index] = null;
    }
    if (soloAudioSlot === index) {
        setSoloAudioSlot(null);
    }
  }

  const handleMasterPlayPause = (play: boolean) => {
    setIsMasterPlaying(play);
    gridState.forEach((cell, index) => {
        if (cell.media) {
            const video = videoRefs.current[index];
            if (video) {
                play ? video.play().catch(console.error) : video.pause();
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
     setGridState(Array(gridLayouts[gridType].count).fill(null).map(() => ({...initialCellState})));
     setSoloAudioSlot(null);
  };
  
  const toggleIndividualPlay = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRefs.current[index];
    if (video) {
        const shouldPlay = !gridState[index].isPlaying;
        shouldPlay ? video.play().catch(console.error) : video.pause();
    }
  }

  const handleMasterSeek = (value: number[]) => {
      const time = value[0];
      videoRefs.current.forEach((video, index) => {
        if (video && gridState[index].media) {
            video.currentTime = time;
            updateGridState(index, { progress: time });
        }
      });
  };

  const maxDuration = React.useMemo(() => {
    return Math.max(0, ...gridState.map(cell => cell.duration).filter(Boolean));
  }, [gridState]);

  const masterProgress = React.useMemo(() => {
    const firstActiveVideo = videoRefs.current.find((v, i) => v && gridState[i].media);
    return firstActiveVideo?.currentTime || 0;
  }, [gridState]);


  const { rows, cols } = gridLayouts[gridType];
  const gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  const gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

  React.useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video) {
        const isMutedBySolo = soloAudioSlot !== null && soloAudioSlot !== index;
        video.muted = isMutedBySolo || isGlobalMuted || gridState[index].isMuted;
        video.volume = masterVolume;
      }
    });
  }, [soloAudioSlot, gridState, masterVolume, isGlobalMuted]);

  React.useEffect(() => {
    const anyVideoPlaying = gridState.some(cell => cell.isPlaying);
    setIsMasterPlaying(anyVideoPlaying);
  }, [gridState]);


  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const date = new Date(0);
    date.setSeconds(timeInSeconds);
    const timeString = date.toISOString().substr(11, 8);
    return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
  };


  return (
    <TooltipProvider>
    <div className="flex flex-col h-full bg-card">
      <div className="flex-shrink-0 p-2 border-b">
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

        <div
            className="grid flex-grow gap-px bg-border"
            style={{ gridTemplateColumns, gridTemplateRows }}
        >
            {gridState.map(({media, isPlaying}, index) => (
            <div key={index} className="flex items-center justify-center relative bg-background group/cell">
                {media ? (
                <div className="w-full h-full relative cursor-pointer" onClick={(e) => toggleIndividualPlay(index, e)}>
                    <video
                        ref={el => {
                           if (el && videoRefs.current[index] !== el) {
                                videoRefs.current[index] = el;
                                
                                const onLoadedMetadata = () => updateGridState(index, { duration: el.duration });
                                const onPlay = () => updateGridState(index, { isPlaying: true });
                                const onPause = () => updateGridState(index, { isPlaying: false });
                                const onEnded = () => {
                                    if (!el.loop) {
                                        updateGridState(index, { isPlaying: false });
                                    }
                                };
                                
                                const setupTimeUpdater = () => {
                                    const onTimeUpdate = () => {
                                        if(el) {
                                            updateGridState(index, { progress: el.currentTime });
                                            animationFrameRefs.current[index] = requestAnimationFrame(onTimeUpdate);
                                        }
                                    }
                                    onTimeUpdate();
                                };

                                if (animationFrameRefs.current[index]) {
                                    cancelAnimationFrame(animationFrameRefs.current[index]);
                                }
                                
                                el.addEventListener('loadedmetadata', onLoadedMetadata);
                                el.addEventListener('play', onPlay);
                                el.addEventListener('pause', onPause);
                                el.addEventListener('ended', onEnded);
                                setupTimeUpdater();
                            }
                        }}
                        src={media.url}
                        className="w-full h-full object-cover"
                        loop={gridState[index].isLooping}
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none"/>
                    
                    <div className="absolute top-1 right-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={(e) => handleClearSlot(index, e)}><X className="h-4 w-4"/></Button>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className={cn("opacity-0 group-hover/cell:opacity-100 transition-opacity", isPlaying && "opacity-0")}>
                           <div className="bg-black/50 rounded-full p-2">
                             <Play className="w-8 h-8 text-white fill-white"/>
                           </div>
                        </div>
                    </div>

                    <div className="absolute bottom-1 left-2 pointer-events-none">
                       <p className="text-xs text-white font-medium drop-shadow-md">{media.title}</p>
                    </div>
                </div>
                ) : (
                <Button variant="outline" onClick={() => handleOpenDialog(index)} className="flex flex-col h-24 w-40 gap-2">
                    <Layers className="w-8 h-8 text-muted-foreground"/>
                    <span className="text-sm">Select Video</span>
                </Button>
                )}
            </div>
            ))}
        </div>
        
        <div className="flex-shrink-0 flex flex-col gap-2 p-2 mt-auto bg-card border-t">
            <div className="flex items-center gap-2">
                 <span className="text-xs font-mono text-muted-foreground w-14 text-center">{formatTime(masterProgress)}</span>
                 <Slider
                    value={[masterProgress]}
                    max={maxDuration || 1}
                    step={0.1}
                    onValueChange={handleMasterSeek}
                    className="flex-grow"
                 />
                 <span className="text-xs font-mono text-muted-foreground w-14 text-center">{formatTime(maxDuration)}</span>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                     <Tooltip><TooltipTrigger asChild><Button onClick={handleSyncAll} variant="ghost" size="icon"><RotateCcw /></Button></TooltipTrigger><TooltipContent><p>Sync all to 0:00</p></TooltipContent></Tooltip>
                     <Tooltip><TooltipTrigger asChild><Button onClick={handleClearAll} variant="ghost" size="icon"><X /></Button></TooltipTrigger><TooltipContent><p>Clear All Slots</p></TooltipContent></Tooltip>
                </div>
                 <div className="flex items-center gap-2">
                     <Button onClick={() => handleMasterPlayPause(!isMasterPlaying)} variant="ghost" size="icon" className="h-10 w-10">
                        {isMasterPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </Button>
                </div>
                <div className="flex items-center gap-2 w-32">
                    <Button onClick={() => setIsGlobalMuted(!isGlobalMuted)} variant="ghost" size="icon">
                        {isGlobalMuted ? <VolumeX /> : masterVolume === 0 ? <VolumeX /> : masterVolume < 0.5 ? <Volume1 /> : <Volume2 />}
                    </Button>
                     <Slider
                        value={[isGlobalMuted ? 0 : masterVolume]}
                        max={1}
                        step={0.05}
                        onValueChange={(v) => {
                            setMasterVolume(v[0]);
                            if(v[0] > 0) setIsGlobalMuted(false);
                        }}
                        className="w-24"
                    />
                </div>
            </div>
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

    