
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
                play ? video.play() : video.pause();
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
  
  const toggleLoop = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { isLooping: !gridState[index].isLooping });
  };

  const handleMasterSeek = (value: number[]) => {
      const time = value[0];
      videoRefs.current.forEach((video, index) => {
        if (video && gridState[index].media) {
            video.currentTime = time;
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
                 <Button onClick={handleSyncAll} variant="secondary" size="sm">
                    <RotateCcw className="mr-2 h-4 w-4" /> Sync to 0:00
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
            {gridState.map(({media, isPlaying, progress, duration, isLooping}, index) => (
            <Card key={index} className="flex items-center justify-center relative overflow-hidden bg-muted/40 group/cell">
                {media ? (
                <div className="w-full h-full relative cursor-pointer" onClick={(e) => toggleIndividualPlay(index, e)}>
                    <video
                        ref={el => {
                            videoRefs.current[index] = el;
                            if (el && !animationFrameRefs.current[index]) {
                                const onLoadedMetadata = () => updateGridState(index, { duration: el.duration });
                                const onPlay = () => updateGridState(index, { isPlaying: true });
                                const onPause = () => updateGridState(index, { isPlaying: false });
                                
                                el.addEventListener('loadedmetadata', onLoadedMetadata);
                                el.addEventListener('play', onPlay);
                                el.addEventListener('pause', onPause);
                                
                                const onTimeUpdate = () => {
                                    if(el) updateGridState(index, { progress: el.currentTime });
                                    animationFrameRefs.current[index] = requestAnimationFrame(onTimeUpdate);
                                }
                                onTimeUpdate();
                                
                                // Cleanup
                                return () => {
                                    el.removeEventListener('loadedmetadata', onLoadedMetadata);
                                    el.removeEventListener('play', onPlay);
                                    el.removeEventListener('pause', onPause);
                                    cancelAnimationFrame(animationFrameRefs.current[index]);
                                };
                            }
                        }}
                        src={media.url}
                        className="w-full h-full object-cover"
                        loop={isLooping}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none"/>
                    
                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                        <Tooltip><TooltipTrigger asChild><Button variant="secondary" size="icon" className={cn("h-7 w-7", isLooping && "bg-primary text-primary-foreground hover:bg-primary/90")} onClick={(e) => toggleLoop(index, e)}><Repeat className="h-4 w-4"/></Button></TooltipTrigger><TooltipContent><p>Toggle Loop</p></TooltipContent></Tooltip>
                        <Tooltip><TooltipTrigger asChild><Button variant="secondary" size="icon" className={cn("h-7 w-7", soloAudioSlot === index && "bg-primary text-primary-foreground hover:bg-primary/90")} onClick={(e) => toggleSoloAudio(index, e)}><Volume2 className="h-4 w-4"/></Button></TooltipTrigger><TooltipContent><p>Solo Audio</p></TooltipContent></Tooltip>
                        <Tooltip><TooltipTrigger asChild><Button variant="destructive" size="icon" className="h-7 w-7" onClick={(e) => handleClearSlot(index, e)}><X className="h-4 w-4"/></Button></TooltipTrigger><TooltipContent><p>Clear Slot</p></TooltipContent></Tooltip>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 flex flex-col gap-2 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                        <Slider value={[progress]} max={duration || 1} step={0.1} className="h-2 cursor-pointer" onValueChange={(v) => {
                            const video = videoRefs.current[index];
                            if (video) video.currentTime = v[0];
                        }} onClick={(e) => e.stopPropagation()}/>
                        <div className="flex items-center justify-between pointer-events-auto">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={(e) => toggleIndividualPlay(index, e)}>
                                {isPlaying ? <Pause className="w-5 h-5 fill-white"/> : <Play className="w-5 h-5 fill-white"/>}
                            </Button>
                            <span className="text-xs text-white font-mono bg-black/50 px-1.5 py-0.5 rounded-sm">{formatTime(progress)} / {formatTime(duration)}</span>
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
        
        <Card className="flex items-center gap-4 p-2 mt-auto">
            <Button onClick={() => handleMasterPlayPause(!isMasterPlaying)} variant="secondary" size="icon" className="h-10 w-10">
                {isMasterPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-2">
                <Button onClick={() => setIsGlobalMuted(!isGlobalMuted)} variant="ghost" size="icon">
                    {isGlobalMuted ? <VolumeX className="h-5 w-5" /> : masterVolume === 0 ? <VolumeX className="h-5 w-5"/> : masterVolume < 0.5 ? <Volume1 className="h-5 w-5"/> : <Volume2 className="h-5 w-5"/>}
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
            <span className="text-sm font-mono text-muted-foreground">{formatTime(masterProgress)}</span>
            <Slider
                value={[masterProgress]}
                max={maxDuration}
                step={0.1}
                onValueChange={handleMasterSeek}
                className="flex-grow"
            />
            <span className="text-sm font-mono text-muted-foreground">{formatTime(maxDuration)}</span>
        </Card>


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
