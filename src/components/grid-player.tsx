
"use client";

import * as React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { MediaFile, VideoCellState, Snapshot } from "@/types";
import { SelectMediaDialog } from "./select-media-dialog";
import { VideoCell } from "./video-cell";
import { GridPlayerControls } from "./grid-player-controls";
import { SnapshotGallery } from "./snapshot-gallery";
import { useToast } from "@/hooks/use-toast";

export type GridType = "1x1" | "2x1" | "1x2" | "2x2" | "3x2" | "3x3";

export const gridLayouts: Record<GridType, { rows: number; cols: number; count: number }> = {
  "1x1": { rows: 1, cols: 1, count: 1 },
  "1x2": { rows: 1, cols: 2, count: 2 },
  "2x1": { rows: 2, cols: 1, count: 2 },
  "2x2": { rows: 2, cols: 2, count: 4 },
  "3x2": { rows: 3, cols: 2, count: 6 },
  "3x3": { rows: 3, cols: 3, count: 9 },
};

export const initialCellState: Omit<VideoCellState, 'media'> = {
  isPlaying: false,
  progress: 0,
  duration: 0,
  isMuted: true,
  isLooping: false,
  volume: 1,
  playbackRate: 1,
  startTime: 0,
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
  
  const [snapshots, setSnapshots] = React.useState<Snapshot[]>([]);
  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const { toast } = useToast();

  const updateGridState = (index: number, updates: Partial<VideoCellState>) => {
    setGridState(prev => {
        const newState = [...prev];
        if (newState[index]) {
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
      const newGrid: VideoCellState[] = Array(newCount).fill(null).map(() => ({ media: null, ...initialCellState }));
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
        media, 
        ...initialCellState, 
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
            if (activeVideoSlot !== null && activeVideoSlot !== index) {
              return;
            }
            updateGridState(index, { isPlaying: play });
        }
    });
  };

  React.useEffect(() => {
    gridState.forEach((cell, index) => {
      if (!cell.media) return;
      if (activeVideoSlot !== null) {
        if (index !== activeVideoSlot && cell.isPlaying) {
          updateGridState(index, { isPlaying: false });
        }
      }
    });
    if (activeVideoSlot === null) {
      handleMasterPlayPause(isMasterPlaying);
    }
  }, [activeVideoSlot]);

  React.useEffect(() => {
    const anyVideoPlaying = activeVideoSlot !== null 
        ? gridState[activeVideoSlot]?.isPlaying 
        : gridState.some(cell => cell.isPlaying);
    if (isMasterPlaying !== anyVideoPlaying) {
      setIsMasterPlaying(!!anyVideoPlaying);
    }
  }, [gridState, activeVideoSlot, isMasterPlaying]);
  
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
     setGridState(Array(gridLayouts[gridType].count).fill(null).map(() => ({ media: null, ...initialCellState })));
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
    const activeCell = activeVideoSlot !== null ? gridState[activeVideoSlot] : null;
    if (activeCell) return activeCell.progress;
    
    const firstPlayingCell = gridState.find(c => c.isPlaying);
    return firstPlayingCell?.progress || 0;
  }, [gridState, activeVideoSlot]);

  const { rows, cols } = gridLayouts[gridType];
  const gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  const gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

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

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target as HTMLElement).closest('[tabindex="0"]')) return;
      
      switch(e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          handleMasterPlayPause(!isMasterPlaying);
          break;
        case 'arrowleft':
          e.preventDefault();
          handleMasterSeek([Math.max(0, masterProgress - 5)]);
          break;
        case 'arrowright':
          e.preventDefault();
          handleMasterSeek([Math.min(maxDuration, masterProgress + 5)]);
          break;
        case 'm':
          setIsGlobalMuted(prev => !prev);
          break;
        case 'f':
            e.preventDefault();
            toggleFullscreen();
            break;
        case 'r':
            e.preventDefault();
            handleSyncAll();
            break;
      }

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

  const handleSnapshot = (index: number) => {
    const video = videoRefs.current[index];
    const media = gridState[index].media;
    if (!video || !media) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setSnapshots(prev => [...prev, { id: `snap-${Date.now()}`, dataUrl, title: media.title, timestamp: video.currentTime }]);
      toast({
        title: "Snapshot Captured!",
        description: `${media.title} at ${new Date(video.currentTime * 1000).toISOString().substr(14, 5)}`,
      })
    }
  }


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
                    onSnapshot={handleSnapshot}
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
            snapshotCount={snapshots.length}
            onOpenGallery={() => setIsGalleryOpen(true)}
        />

        <SelectMediaDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            mediaFiles={mediaFiles}
            onSelectMedia={handleSelectMedia}
        />

        <SnapshotGallery
            isOpen={isGalleryOpen}
            onClose={() => setIsGalleryOpen(false)}
            snapshots={snapshots}
            setSnapshots={setSnapshots}
        />
    </div>
    </TooltipProvider>
  );
}
