
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Layers, Pause, Play, Focus, X, Link, Home, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaFile, VideoCellState } from "@/types";
import { VideoCellPopover } from "./video-cell-popover";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { initialCellState } from "./grid-player";
import { motion, AnimatePresence } from "framer-motion";

interface VideoCellProps {
  index: number;
  cellState: VideoCellState;
  videoRef: (el: HTMLVideoElement | null) => void;
  updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
  handleOpenDialog: (index: number) => void;
  isGlobalMuted: boolean;
  masterVolume: number;
  activeVideoSlot: number | null;
  setActiveVideoSlot: (index: number | null) => void;
  handleSyncAllToTime: (time: number) => void;
  onSnapshot: (index: number) => void;
  onFullscreen: () => void;
  isDragOver: boolean;
  setDragOver: (index: number | null) => void;
  onSlotDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
  soloAudioSlot: number | null; // Keep for potential future use
  setSoloAudioSlot: (index: number | null) => void; // Keep for potential future use
}

const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const date = new Date(0);
    date.setSeconds(timeInSeconds);
    const timeString = date.toISOString().substr(11, 8);
    return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
};

export function VideoCell({
  index,
  cellState,
  videoRef,
  updateGridState,
  handleOpenDialog,
  isGlobalMuted,
  masterVolume,
  activeVideoSlot,
  setActiveVideoSlot,
  handleSyncAllToTime,
  onSnapshot,
  onFullscreen,
  isDragOver,
  setDragOver,
  onSlotDrop,
  onDragStart,
  onDragEnd
}: VideoCellProps) {
  const { media, isPlaying, transform, aspectRatio, progress, duration, startTime, isMuted, volume } = cellState;
  const cellRef = React.useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = React.useState(false);

  const isActive = activeVideoSlot === index;
  
  React.useEffect(() => {
    const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
    if (video) {
        if(isPlaying && video.paused) {
            video.play().catch(console.error);
        } else if (!isPlaying && !video.paused) {
            video.pause();
        }
    }
  }, [isPlaying, index]);

  React.useEffect(() => {
    const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
    if(video) {
      video.muted = isGlobalMuted || isMuted;
      video.volume = isGlobalMuted ? 0 : volume * masterVolume;
      video.loop = cellState.isLooping;
      video.playbackRate = cellState.playbackRate;

      if (video.loop && video.currentTime >= (duration || video.duration)) {
        video.currentTime = startTime;
      }
    }
  }, [isGlobalMuted, isMuted, volume, masterVolume, cellState.isLooping, cellState.playbackRate, index, duration, startTime]);

  const toggleIndividualPlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (media) {
        updateGridState(index, { isPlaying: !isPlaying });
    }
  };
  
  const handleIndividualSeek = (value: number[]) => {
     const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
     if(video) {
        video.currentTime = value[0];
        updateGridState(index, { progress: value[0] });
     }
  };

  const handleSetStartTime = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    updateGridState(index, { startTime: progress });
  };
  
  React.useEffect(() => {
    const currentCell = cellRef.current;
    if (!currentCell || !media) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        if(e.key.toLowerCase() === 's') {
            e.preventDefault();
            handleSetStartTime();
        }
    }
    const onFocus = () => currentCell.addEventListener('keydown', handleKeyDown);
    const onBlur = () => currentCell.removeEventListener('keydown', handleKeyDown);
    currentCell.addEventListener('focus', onFocus);
    currentCell.addEventListener('blur', onBlur);
    return () => {
        currentCell.removeEventListener('focus', onFocus);
        currentCell.removeEventListener('blur', onBlur);
    }
  }, [progress, media]);

  const handleClearSlot = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { media: null, ...initialCellState });
    const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
    if (video) {
      video.src = "";
      video.load();
    }
    if (activeVideoSlot === index) setActiveVideoSlot(null);
  };

  const handleFocusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveVideoSlot(isActive ? null : index);
  };

  const handleSyncClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleSyncAllToTime(progress);
  };

  const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation();
      updateGridState(index, { isMuted: !isMuted });
  }
  
  const handleDoubleClick = () => {
    if (media) {
      onFullscreen();
    }
  };

  return (
    <div 
        ref={cellRef}
        tabIndex={0}
        className={cn(
            "flex items-center justify-center relative bg-black group/cell overflow-hidden transition-all outline-none border border-transparent",
            isActive && "ring-2 ring-primary ring-inset z-10 border-primary",
            isDragOver && !cellState.media && "bg-primary/20",
        )}
        onDragEnter={() => setDragOver(index)}
        onDragLeave={() => setDragOver(null)}
        onDrop={onSlotDrop}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDoubleClick={handleDoubleClick}
    >
      {media ? (
        <div className="w-full h-full relative flex flex-col">
           <div 
            className="w-full h-8 bg-black/40 flex-shrink-0 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing"
            draggable
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            >
            <div className="flex items-center gap-1.5 overflow-hidden">
                <span className="text-xs font-bold text-neutral-300 bg-neutral-700/80 w-5 h-5 flex items-center justify-center rounded-sm flex-shrink-0">{index + 1}</span>
                <p className="text-xs text-white font-medium truncate shrink">{media.title}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-white/20 hover:text-white" onClick={handleClearSlot}>
                <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="w-full flex-grow relative overflow-hidden" onClick={toggleIndividualPlay}>
            <video
              id={`video-${index}`}
              ref={videoRef}
              src={media.url}
              onLoadedMetadata={(e) => updateGridState(index, { duration: e.currentTarget.duration })}
              onTimeUpdate={(e) => updateGridState(index, { progress: e.currentTarget.currentTime })}
              className={cn("w-full h-full transition-transform duration-200", {
                'object-contain': aspectRatio === 'contain',
                'object-cover': aspectRatio === 'cover',
                'object-fill': aspectRatio === 'fill',
              })}
              style={{
                transform: `rotate(${transform.rotate}deg) skew(${transform.skew}deg) scale(${transform.scale}) translateX(${transform.translateX}px) translateY(${transform.translateY}px) scaleX(${transform.flipX ? -1 : 1})`,
              }}
            />
            
            <div className={cn("absolute inset-0 flex items-center justify-center transition-opacity bg-black/20", !isPlaying ? "opacity-100" : "opacity-0 group-hover/cell:opacity-100")}>
              <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm"><Play className="h-8 w-8 text-white fill-white" /></div>
            </div>
          </div>
          
          <AnimatePresence>
            {isHovered && (
            <motion.div 
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className={cn(
                  "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-2 gap-1.5"
                )}
                onClick={e => e.stopPropagation()}
            >
                <Slider
                    value={[progress]}
                    min={startTime}
                    max={duration || 1}
                    step={0.1}
                    onValueChange={handleIndividualSeek}
                    className="h-1.5 cursor-pointer"
                    onClick={e => e.stopPropagation()}
                />
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={toggleIndividualPlay}>
                            {isPlaying ? <Pause className="h-4 w-4 fill-white"/> : <Play className="h-4 w-4 fill-white"/>}
                        </Button></TooltipTrigger><TooltipContent side="top"><p>{isPlaying ? 'Pause' : 'Play'}</p></TooltipContent></Tooltip>
                        
                        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={toggleMute}>
                            {isMuted ? <VolumeX className="h-4 w-4"/> : <Volume2 className="h-4 w-4"/>}
                        </Button></TooltipTrigger><TooltipContent side="top"><p>{isMuted ? 'Unmute' : 'Mute'}</p></TooltipContent></Tooltip>
                    </div>
                    <span className="text-xs font-mono text-white bg-black/40 px-1.5 py-0.5 rounded-sm tabular-nums">{formatTime(progress)} / {formatTime(duration)}</span>
                    <div className="flex items-center gap-0.5">
                        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={handleSetStartTime}>
                        <Home className="h-4 w-4" />
                        </Button></TooltipTrigger><TooltipContent side="top"><p>Set Start Point (S)</p></TooltipContent></Tooltip>
                        
                        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={handleSyncClick}>
                        <Link className="h-4 w-4" />
                        </Button></TooltipTrigger><TooltipContent side="top"><p>Sync all to this time</p></TooltipContent></Tooltip>
                        
                        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className={cn("h-7 w-7 text-white hover:bg-white/20 hover:text-white", isActive && "bg-primary/50 text-white")} onClick={handleFocusClick}>
                        <Focus className="h-4 w-4" />
                        </Button></TooltipTrigger><TooltipContent side="top"><p>Toggle Focus ({index+1})</p></TooltipContent></Tooltip>
                        
                        <VideoCellPopover
                            index={index}
                            cellState={cellState}
                            updateGridState={updateGridState}
                            onSnapshot={() => onSnapshot(index)}
                        />
                    </div>
                </div>
            </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <Button variant="ghost" onClick={() => handleOpenDialog(index)} className="flex flex-col h-32 w-48 gap-2 text-neutral-400 border-2 border-dashed border-neutral-700 hover:bg-neutral-800 hover:text-white hover:border-primary">
          <Layers className="w-8 h-8" />
          <span className="text-sm">Select Video</span>
          <span className="text-xs">or drag & drop file here</span>
        </Button>
      )}
    </div>
  );
}

    