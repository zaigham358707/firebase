
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Layers, Pause, Play, Focus, X, Link } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types";
import { VideoCellPopover } from "./video-cell-popover";

export interface VideoCellState {
  media: MediaFile | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  isMuted: boolean;
  isLooping: boolean;
  volume: number;
  playbackRate: number;
  transform: {
    rotate: number;
    flipX: boolean;
  };
  aspectRatio: 'contain' | 'cover' | 'fill';
}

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
}: VideoCellProps) {
  const { media, isPlaying, transform, aspectRatio, progress } = cellState;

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
    }
  }, [isPlaying, soloAudioSlot, isGlobalMuted, masterVolume, cellState.isLooping, cellState.playbackRate, index]);


  const toggleIndividualPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (media) {
        updateGridState(index, { isPlaying: !isPlaying });
    }
  };

  const handleClearSlot = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { 
      media: null,
      isPlaying: false,
      progress: 0,
      duration: 0,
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
    <div className={cn(
        "flex items-center justify-center relative bg-background group/cell overflow-hidden transition-all",
        isActive && "ring-2 ring-primary ring-inset"
      )}
    >
      {media ? (
        <div className="w-full h-full relative">
          <video
            id={`video-${index}`}
            ref={videoRef}
            src={media.url}
            onLoadedMetadata={(e) => updateGridState(index, { duration: e.currentTarget.duration })}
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none" />

          <div className="absolute top-1 right-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={handleClearSlot}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cell:opacity-100 transition-opacity" onClick={toggleIndividualPlay}>
             {!isPlaying && <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm"><Play className="h-8 w-8 text-white fill-white" /></div>}
          </div>

          <div className="absolute bottom-1 left-2 pointer-events-none">
            <p className="text-xs text-white font-medium drop-shadow-md">{media.title}</p>
          </div>

          <div className="absolute bottom-1 right-1 flex items-center gap-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
            <span className="text-xs font-mono text-white bg-black/40 px-1.5 py-0.5 rounded-sm">{formatTime(progress)}</span>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={handleSyncClick}>
              <Link className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn("h-7 w-7 text-white hover:bg-white/20 hover:text-white", isActive && "bg-primary/50 text-white")} onClick={handleFocusClick}>
              <Focus className="h-4 w-4" />
            </Button>
            <VideoCellPopover
                index={index}
                cellState={cellState}
                updateGridState={updateGridState}
                soloAudioSlot={soloAudioSlot}
                setSoloAudioSlot={setSoloAudioSlot}
            />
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
