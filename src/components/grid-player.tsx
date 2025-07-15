
"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { MediaFile } from "@/types";
import { SelectMediaDialog } from "./select-media-dialog";
import { VideoCell, type VideoCellState } from "./video-cell";
import { GridPlayerControls } from "./grid-player-controls";

export type GridType = "1x1" | "2x1" | "1x2" | "2x2" | "3x2" | "3x3";

export const gridLayouts: Record<GridType, { rows: number; cols: number; count: number }> = {
  "1x1": { rows: 1, cols: 1, count: 1 },
  "1x2": { rows: 1, cols: 2, count: 2 },
  "2x1": { rows: 2, cols: 1, count: 2 },
  "2x2": { rows: 2, cols: 2, count: 4 },
  "3x2": { rows: 3, cols: 2, count: 6 },
  "3x3": { rows: 3, cols: 3, count: 9 },
};

export const initialCellState: VideoCellState = {
  media: null,
  isPlaying: false,
  progress: 0,
  duration: 0,
  isMuted: true,
  isLooping: false,
  volume: 1,
  playbackRate: 1,
  transform: {
    rotate: 0,
    flipX: false,
  },
  aspectRatio: 'contain',
};

export function GridPlayer({ mediaFiles }: { mediaFiles: MediaFile[] }) {
  const [gridType, setGridType] = React.useState<GridType>("2x2");
  const [gridState, setGridState] = React.useState<VideoCellState[]>([]);
  
  const playerRef = React.useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<number | null>(null);
  const [soloAudioSlot, setSoloAudioSlot] = React.useState<number | null>(null);
  const [activeVideoSlot, setActiveVideoSlot] = React.useState<number | null>(null);
  
  const [isMasterPlaying, setIsMasterPlaying] = React.useState(false);
  const [masterVolume, setMasterVolume] = React.useState(1);
  const [isGlobalMuted, setIsGlobalMuted] = React.useState(false);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const animationFrameRef = React.useRef<number>();

  const updateGridState = (index: number, updates: Partial<VideoCellState>) => {
    setGridState(prev => {
        const newState = [...prev];
        if (newState[index]) {
            // Handle nested transform object
            if (updates.transform) {
                newState[index].transform = { ...newState[index].transform, ...updates.transform };
                delete updates.transform;
            }
            newState[index] = { ...newState[index], ...updates };
        }
        return newState;
    });
  };

  React.useEffect(() => {
    const newCount = gridLayouts[gridType].count;
    setGridState(prev => {
      const newGrid: VideoCellState[] = Array(newCount).fill(null).map(() => ({...initialCellState}));
      for (let i = 0; i < Math.min(prev.length, newCount); i++) {
        newGrid[i] = prev[i];
      }
      return newGrid;
    });
    videoRefs.current = videoRefs.current.slice(0, newCount);
  }, [gridType]);

  const handleSelectMedia = (media: MediaFile) => {
    if (activeSlot !== null) {
      updateGridState(activeSlot, { 
        ...initialCellState, 
        media, 
        isMuted: soloAudioSlot !== null,
        volume: masterVolume,
      });
      setActiveSlot(null);
      setIsDialogOpen(false);
    }
  };
  
  const handleOpenDialog = (index: number) => {
    setActiveSlot(index);
    setIsDialogOpen(true);
  };

  const handleMasterPlayPause = (play: boolean) => {
    setIsMasterPlaying(play);
    gridState.forEach((cell, index) => {
        if (cell.media) {
            // In single mode, only affect the active video
            if (activeVideoSlot !== null && activeVideoSlot !== index) {
              return;
            }
            updateGridState(index, { isPlaying: play });
        }
    });
  };

  // Effect for single mode (activeVideoSlot)
  React.useEffect(() => {
    gridState.forEach((cell, index) => {
      if (!cell.media) return;
      if (activeVideoSlot !== null) {
        // If there's an active slot, pause all non-active videos
        if (index !== activeVideoSlot && cell.isPlaying) {
          updateGridState(index, { isPlaying: false });
        }
      }
    });
    // When exiting single mode, master play state dictates if they resume
    if (activeVideoSlot === null) {
      handleMasterPlayPause(isMasterPlaying);
    }
  }, [activeVideoSlot, isMasterPlaying]);
  
  const handleSyncAll = () => {
    videoRefs.current.forEach(video => {
        if (video) video.currentTime = 0;
    });
  };

  const handleSyncAllToTime = (time: number) => {
    videoRefs.current.forEach((video, index) => {
      if (video && gridState[index].media) {
          video.currentTime = time;
          updateGridState(index, { progress: time });
      }
    });
  };

  const handleClearAll = () => {
     setGridState(Array(gridLayouts[gridType].count).fill(null).map(() => ({...initialCellState})));
     setSoloAudioSlot(null);
     setActiveVideoSlot(null);
  };

  const handleMasterSeek = (value: number[]) => {
      const time = value[0];
      handleSyncAllToTime(time);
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
    const anyVideoPlaying = gridState.some(cell => cell.isPlaying);
    setIsMasterPlaying(anyVideoPlaying);
  }, [gridState]);

  // Main animation frame loop for time updates
  React.useEffect(() => {
      const timeUpdater = () => {
          gridState.forEach((cell, index) => {
              const video = videoRefs.current[index];
              if (video && !video.paused) {
                  if (cell.progress !== video.currentTime) {
                      updateGridState(index, { progress: video.currentTime });
                  }
              }
          });
          animationFrameRef.current = requestAnimationFrame(timeUpdater);
      }
      animationFrameRef.current = requestAnimationFrame(timeUpdater);
      return () => {
          if (animationFrameRef.current) {
              cancelAnimationFrame(animationFrameRef.current);
          }
      }
  }, [gridState]); // This dependency array is correct because updateGridState is stable

   const toggleFullscreen = () => {
    const elem = playerRef.current;
    if (!elem) return;

    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts if an input field is focused
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch(e.key) {
        case ' ': // Spacebar
          e.preventDefault();
          handleMasterPlayPause(!isMasterPlaying);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleMasterSeek([Math.max(0, masterProgress - 5)]);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleMasterSeek([Math.min(maxDuration, masterProgress + 5)]);
          break;
        case 'm':
        case 'M':
          setIsGlobalMuted(prev => !prev);
          break;
        case 'f':
        case 'F':
            e.preventDefault();
            toggleFullscreen();
            break;
        case 'r':
        case 'R':
            e.preventDefault();
            handleSyncAll();
            break;
      }

      // Number keys 1-9 for focusing video
      const keyNumber = parseInt(e.key);
      if (!isNaN(keyNumber) && keyNumber > 0 && keyNumber <= gridState.length) {
          const index = keyNumber - 1;
          if (gridState[index].media) {
              setActiveVideoSlot(prev => (prev === index ? null : index));
          }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMasterPlaying, masterProgress, maxDuration, gridState]);


  return (
    <TooltipProvider>
    <div ref={playerRef} className="flex flex-col h-full bg-card">
        <div
            className="grid flex-grow gap-px bg-border overflow-hidden"
            style={{ gridTemplateColumns, gridTemplateRows }}
        >
            {gridState.map((cellState, index) => (
                <VideoCell
                    key={index}
                    index={index}
                    cellState={cellState}
                    videoRef={el => videoRefs.current[index] = el}
                    updateGridState={updateGridState}
                    handleOpenDialog={handleOpenDialog}
                    soloAudioSlot={soloAudioSlot}
                    setSoloAudioSlot={setSoloAudioSlot}
                    isGlobalMuted={isGlobalMuted}
                    masterVolume={masterVolume}
                    activeVideoSlot={activeVideoSlot}
                    setActiveVideoSlot={setActiveVideoSlot}
                    handleSyncAllToTime={handleSyncAllToTime}
                />
            ))}
        </div>
        
        <GridPlayerControls
            gridType={gridType}
            setGridType={setGridType}
            handleSyncAll={handleSyncAll}
            handleClearAll={handleClearAll}
            masterProgress={masterProgress}
            maxDuration={maxDuration}
            handleMasterSeek={handleMasterSeek}
            isMasterPlaying={isMasterPlaying}
            handleMasterPlayPause={handleMasterPlayPause}
            isGlobalMuted={isGlobalMuted}
            setIsGlobalMuted={setIsGlobalMuted}
            masterVolume={masterVolume}
            setMasterVolume={setMasterVolume}
            toggleFullscreen={toggleFullscreen}
            isFullscreen={isFullscreen}
        />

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
