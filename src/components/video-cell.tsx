
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Layers, Pause, Play, Focus, X, Link, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaFile, VideoCellState } from "@/types";
import { VideoCellPopover } from "./video-cell-popover";

interface VideoCellProps {
  index: number;
  cellState: VideoCellState;
  videoRef: (el: HTMLVideoElement | null) => void;
  updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
  handleOpenDialog: (index: number) => void;
  soloAudioSlot: number | null;
  setSoloAudioSlot: (index: number | null) => void;
  isGlobalMuted: boolean;
  masterVolume: number;
  activeVideoSlot: number | null;
  setActiveVideoSlot: (index: number | null) => void;
  handleSyncAllToTime: (time: number) => void;
  onSnapshot: (index: number) => void;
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
  soloAudioSlot,
  setSoloAudioSlot,
  isGlobalMuted,
  masterVolume,
  activeVideoSlot,
  setActiveVideoSlot,
  handleSyncAllToTime,
  onSnapshot
}: VideoCellProps) {
  const { media, isPlaying, transform, aspectRatio, progress, duration, startTime } = cellState;
  const [isHovered, setIsHovered] = React.useState(false);
  const cellRef = React.useRef<HTMLDivElement>(null);


  const isActive = activeVideoSlot === index;

  React.useEffect(() => {
    const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
    if (video) {
      if (isPlaying && video.paused) {
        video.play().catch(console.error);
      } else if (!isPlaying && !video.paused) {
        video.pause();
      }

      const isSoloed = soloAudioSlot === index;
      const isMutedBySolo = soloAudioSlot !== null && !isSoloed;
      video.muted = isMutedBySolo || isGlobalMuted;
      video.volume = masterVolume;
      video.loop = cellState.isLooping;
      video.playbackRate = cellState.playbackRate;

      if (video.loop && video.currentTime >= (duration || video.duration)) {
        video.currentTime = startTime;
      }
    }
  }, [isPlaying, soloAudioSlot, isGlobalMuted, masterVolume, cellState.isLooping, cellState.playbackRate, index, duration, startTime]);

  const toggleIndividualPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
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
    if (!currentCell) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        if(e.key.toLowerCase() === 's') {
            e.preventDefault();
            handleSetStartTime();
        }
    }

    const onEnter = () => currentCell.addEventListener('keydown', handleKeyDown);
    const onLeave = () => currentCell.removeEventListener('keydown', handleKeyDown);

    currentCell.addEventListener('mouseenter', onEnter);
    currentCell.addEventListener('mouseleave', onLeave);
    currentCell.addEventListener('focus', onEnter);
    currentCell.addEventListener('blur', onLeave);


    return () => {
        currentCell.removeEventListener('mouseenter', onEnter);
        currentCell.removeEventListener('mouseleave', onLeave);
        currentCell.removeEventListener('focus', onEnter);
        currentCell.removeEventListener('blur', onLeave);
    }

  }, [progress]);

  const handleClearSlot = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { 
      media: null,
      isPlaying: false,
      progress: 0,
      duration: 0,
      startTime: 0,
    });
    const video = document.getElementById(`video-${index}`) as HTMLVideoElement | null;
    if (video) {
      video.src = "";
      video.load();
    }
    if (soloAudioSlot === index) {
      setSoloAudioSlot(null);
    }
    if (activeVideoSlot === index) {
      setActiveVideoSlot(null);
    }
  };

  const handleFocusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveVideoSlot(isActive ? null : index);
  };

  const handleSyncClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleSyncAllToTime(progress);
  };

  return (
    <div 
        ref={cellRef}
        tabIndex={0}
        className={cn(
            "flex items-center justify-center relative bg-background group/cell overflow-hidden transition-all outline-none",
            isActive && "ring-2 ring-primary ring-inset"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
    >
      {media ? (
        <div className="w-full h-full relative">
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
              transform: `rotate(${transform.rotate}deg) scaleX(${transform.flipX ? -1 : 1})`,
            }}
            onClick={toggleIndividualPlay}
          />
          <div className={cn("absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent transition-opacity pointer-events-none", isHovered ? "opacity-100" : "opacity-0")} />
          
          <div className={cn("absolute top-1 right-1 transition-opacity", isHovered ? "opacity-100" : "opacity-0")}>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={handleClearSlot}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className={cn("absolute inset-0 flex items-center justify-center transition-opacity", isHovered && !isPlaying ? "opacity-100" : "opacity-0")} onClick={toggleIndividualPlay}>
             <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm"><Play className="h-8 w-8 text-white fill-white" /></div>
          </div>

          <div className="absolute top-1 left-2 pointer-events-none">
            <p className="text-xs text-white font-medium drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded-sm">{media.title}</p>
          </div>
          
          <div 
            className={cn("absolute bottom-0 left-0 right-0 px-2 pb-1 flex flex-col gap-1 transition-opacity", isHovered ? "opacity-100" : "opacity-0")}
            onClick={e => e.stopPropagation()}
           >
            <Slider
                value={[progress]}
                min={startTime}
                max={duration || 1}
                step={0.1}
                onValueChange={handleIndividualSeek}
                className="h-1.5 cursor-pointer [&>span:first-child>span]:bg-primary/70 [&>span:last-child]:h-4 [&>span:last-child]:w-4"
            />
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={toggleIndividualPlay}>
                        {isPlaying ? <Pause className="h-4 w-4 fill-white"/> : <Play className="h-4 w-4 fill-white"/>}
                    </Button>
                    <span className="text-xs font-mono text-white bg-black/40 px-1.5 py-0.5 rounded-sm">{formatTime(progress)} / {formatTime(duration)}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" title="Set this time as start point (S)" onClick={handleSetStartTime}>
                      <Home className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" title="Sync all videos to this time" onClick={handleSyncClick}>
                      <Link className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className={cn("h-7 w-7 text-white hover:bg-white/20 hover:text-white", isActive && "bg-primary/50 text-white")} title="Toggle focus on this video" onClick={handleFocusClick}>
                      <Focus className="h-4 w-4" />
                    </Button>
                    <VideoCellPopover
                        index={index}
                        cellState={cellState}
                        updateGridState={updateGridState}
                        soloAudioSlot={soloAudioSlot}
                        setSoloAudioSlot={setSoloAudioSlot}
                        onSnapshot={() => onSnapshot(index)}
                    />
                </div>
            </div>
          </div>
        </div>
      ) : (
        <Button variant="outline" onClick={() => handleOpenDialog(index)} className="flex flex-col h-24 w-40 gap-2">
          <Layers className="w-8 h-8 text-muted-foreground" />
          <span className="text-sm">Select Video</span>
        </Button>
      )}
    </div>
  );
}
