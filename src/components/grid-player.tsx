
"use client";

import * as React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { MediaFile, VideoCellState, Snapshot, GridStatePreset } from "@/types";
import { SelectMediaDialog } from "./select-media-dialog";
import { VideoCell } from "./video-cell";
import { GridPlayerControls } from "./grid-player-controls";
import { SnapshotGallery } from "./snapshot-gallery";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { FolderOpen, Grid, HelpCircle, Save, UploadCloud } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { WhatsNewDialog } from "./whats-new-dialog";
import { HelpDialog } from "./help-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StateManagerPopover } from "./state-manager-popover";
import { CellFullscreenPlayer } from "./cell-fullscreen-player";

export type GridType = "1x1" | "2x1" | "1x2" | "2x2" | "3x2" | "3x3" | "4x3" | "4x4";

export const gridLayouts: Record<GridType, { rows: number; cols: number; count: number }> = {
  "1x1": { rows: 1, cols: 1, count: 1 },
  "1x2": { rows: 1, cols: 2, count: 2 },
  "2x1": { rows: 2, cols: 1, count: 2 },
  "2x2": { rows: 2, cols: 2, count: 4 },
  "3x2": { rows: 2, cols: 3, count: 6 },
  "3x3": { rows: 3, cols: 3, count: 9 },
  "4x3": { rows: 3, cols: 4, count: 12 },
  "4x4": { rows: 4, cols: 4, count: 16 },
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
    scale: 1,
    rotate: 0,
    flipX: false,
    skew: 0,
    translateX: 0,
    translateY: 0,
  },
  aspectRatio: 'contain',
};

const APP_VERSION = "2.0";

export function GridPlayer({ allMediaFiles, processFiles }: { allMediaFiles: MediaFile[], processFiles: (files: File[]) => Promise<void> }) {
  const [gridType, setGridType] = React.useState<GridType>("2x2");
  const [gridState, setGridState] = React.useState<VideoCellState[]>([]);
  const [hasLoaded, setHasLoaded] = React.useState(false);
  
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
  const [isHelpOpen, setIsHelpOpen] = React.useState(false);

  const [dragOverSlot, setDragOverSlot] = React.useState<number | null>(null);
  const [draggedSlot, setDraggedSlot] = React.useState<number | null>(null);
  
  const [fullscreenCellIndex, setFullscreenCellIndex] = React.useState<number | null>(null);

  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const { toast } = useToast();

  const [savedStates, setSavedStates] = React.useState<GridStatePreset[]>([]);

  // Load saved state from localStorage on initial mount
  React.useEffect(() => {
    try {
      const savedGrid = localStorage.getItem('gridPlayerState_v2');
      if (savedGrid) {
        const { gridType: savedGridType, gridState: savedGridState } = JSON.parse(savedGrid);
        setGridType(savedGridType);
        setGridState(savedGridState.map((cell: any) => ({
          ...initialCellState,
          ...cell,
          isPlaying: false, // Don't autoplay on load
          media: cell.media ? allMediaFiles.find(f => f.id === cell.media.id) || null : null,
        })));
      } else {
        // Initialize with default empty state
        const newCount = gridLayouts[gridType].count;
        setGridState(Array(newCount).fill(null).map(() => ({ media: null, ...initialCellState })));
      }

      const savedPresets = localStorage.getItem('gridPlayerPresets_v2');
      if (savedPresets) {
        setSavedStates(JSON.parse(savedPresets));
      }

    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    }
    setHasLoaded(true);

    const lastVersion = localStorage.getItem('gridPlayerVersion');
    if (lastVersion !== APP_VERSION) {
       setTimeout(() => {
          const whatsNewDialog = document.getElementById('whats-new-trigger');
          whatsNewDialog?.click();
          localStorage.setItem('gridPlayerVersion', APP_VERSION);
       }, 1000);
    }

  }, [allMediaFiles]);

  // Save state to localStorage whenever it changes
  React.useEffect(() => {
    if (!hasLoaded) return;
    try {
      const stateToSave = {
        gridType,
        gridState: gridState.map(cell => ({
            ...cell,
            media: cell.media ? { id: cell.media.id } : null, // Only save media ID
            isPlaying: false, // Don't save playing state
        }))
      };
      localStorage.setItem('gridPlayerState_v2', JSON.stringify(stateToSave));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [gridType, gridState, hasLoaded]);

  React.useEffect(() => {
    localStorage.setItem('gridPlayerPresets_v2', JSON.stringify(savedStates));
  }, [savedStates]);


  const updateGridState = React.useCallback((index: number, updates: Partial<VideoCellState>) => {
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
  }, []);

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
    // Sync master play state with individual states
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

  const handleMasterSeek = (value: number[], seekEnd: boolean = true) => {
    const time = value[0];
    if (seekEnd) {
      handleSyncAllToTime(time);
    } else {
      // Potentially show a preview time on the timeline without seeking yet
      // For now, it seeks immediately
      handleSyncAllToTime(time);
    }
  };
  
  const maxDuration = React.useMemo(() => {
    return Math.max(0, ...gridState.map(cell => cell.duration).filter(Boolean));
  }, [gridState]);

  const masterProgress = React.useMemo(() => {
    const activeCell = activeVideoSlot !== null ? gridState[activeVideoSlot] : null;
    if (activeCell) return activeCell.progress;
    
    if (gridState.length > 0) {
        const firstPlayingCell = gridState.find(c => c.isPlaying);
        return firstPlayingCell?.progress || gridState[0]?.progress || 0;
    }
    return 0;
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

  const handleFrameStep = (direction: number) => {
    const FRAME_RATE = 30;
    const timeStep = direction * (1 / FRAME_RATE);
    handleMasterSeek([Math.max(0, masterProgress + timeStep)]);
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
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target as HTMLElement).closest('[role="dialog"]')) return;
      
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
        case ',':
            e.preventDefault();
            handleFrameStep(-1);
            break;
        case '.':
            e.preventDefault();
            handleFrameStep(1);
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
        case 'g':
            e.preventDefault();
            setIsGalleryOpen(true);
            break;
        case '?':
            e.preventDefault();
            setIsHelpOpen(true);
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

  const onSnapshot = (index: number) => {
    const video = videoRefs.current[index];
    const media = gridState[index].media;
    if (!video || !media) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const { scale, rotate, flipX, translateX, translateY } = gridState[index].transform;
      
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rotate * Math.PI / 180);
      ctx.scale(flipX ? -scale : scale, scale);
      ctx.translate(translateX, translateY);
      ctx.drawImage(video, -video.videoWidth / 2, -video.videoHeight / 2, video.videoWidth, video.videoHeight);
      
      const dataUrl = canvas.toDataURL('image/png');
      setSnapshots(prev => [...prev, { id: `snap-${Date.now()}`, dataUrl, title: media.title, timestamp: video.currentTime }]);
      toast({
        title: "Snapshot Captured!",
        description: `${media.title} at ${new Date(video.currentTime * 1000).toISOString().substr(14, 5)}`,
      })
    }
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverSlot(null);
    if (dragOverSlot !== null && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const videoFile = files.find(f => f.type.startsWith('video/'));
      if(videoFile) {
        setActiveSlot(dragOverSlot);
        await processFiles([videoFile]);
      } else {
        toast({ variant: 'destructive', title: "Invalid File", description: "Please drop a video file."})
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedSlot(index);
  };
  
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    setDraggedSlot(null);
    setDragOverSlot(null);
  }

  const handleSlotDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedSlot !== null && draggedSlot !== index) {
      setGridState(prev => {
        const newGrid = [...prev];
        const dragged = newGrid[draggedSlot];
        newGrid[draggedSlot] = newGrid[index];
        newGrid[index] = dragged;
        return newGrid;
      })
    }
    setDragOverSlot(null);
    setDraggedSlot(null);
  }

  const handleSaveState = (name: string) => {
    const newState: GridStatePreset = {
      id: `state-${Date.now()}`,
      name,
      gridType,
      gridState: gridState.map(cell => ({
        ...cell,
        media: cell.media ? { id: cell.media.id, title: cell.media.title, url: cell.media.url, type: cell.media.type, thumbnailUrl: cell.media.thumbnailUrl } : null,
      })),
    };
    setSavedStates(prev => [...prev, newState]);
    toast({ title: "Grid State Saved", description: `Saved as "${name}"`});
  };

  const handleLoadState = (stateId: string) => {
    const stateToLoad = savedStates.find(s => s.id === stateId);
    if (stateToLoad) {
      setGridType(stateToLoad.gridType);
      setGridState(stateToLoad.gridState.map(cell => ({
        ...cell,
        isPlaying: false,
      })));
      toast({ title: "Grid State Loaded", description: `Loaded "${stateToLoad.name}"` });
    }
  };

  const handleDeleteState = (stateId: string) => {
    setSavedStates(prev => prev.filter(s => s.id !== stateId));
    toast({ title: "Saved State Deleted" });
  };

  const fullscreenMedia = React.useMemo(() => {
    return gridState.map((cell, index) => ({...cell, originalIndex: index}))
                     .filter(cell => cell.media) as (VideoCellState & { originalIndex: number })[];
  }, [gridState]);

  return (
    <TooltipProvider>
    <div ref={playerRef} className="flex flex-col h-full bg-neutral-950 text-white" onDrop={handleDrop} onDragOver={handleDragOver}>
        <div className="flex-shrink-0 p-2 flex items-center justify-between bg-neutral-900 border-b border-neutral-700/50">
            <div className="flex items-center gap-2">
                <Grid className="w-5 h-5 text-neutral-400"/>
                <h1 className="font-semibold text-lg">Grid Player</h1>
            </div>
            <div className="flex items-center gap-2">
                <StateManagerPopover savedStates={savedStates} onSave={handleSaveState} onLoad={handleLoadState} onDelete={handleDeleteState} />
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
                 <WhatsNewDialog />
            </div>
        </div>
        <div
            className="grid flex-grow gap-px bg-neutral-800 overflow-hidden"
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
                    onSnapshot={onSnapshot}
                    onFullscreen={() => setFullscreenCellIndex(index)}
                    isDragOver={dragOverSlot === index}
                    setDragOver={setDragOverSlot}
                    onSlotDrop={(e) => handleSlotDrop(e, index)}
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragEnd={handleDragEnd}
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
            onSaveState={() => {}}
            onLoadState={() => {}}
            onShowHelp={() => setIsHelpOpen(true)}
            onFrameStep={handleFrameStep}
        />

        <SelectMediaDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            mediaFiles={allMediaFiles}
            onSelectMedia={handleSelectMedia}
        />

        <SnapshotGallery
            isOpen={isGalleryOpen}
            onClose={() => setIsGalleryOpen(false)}
            snapshots={snapshots}
            setSnapshots={setSnapshots}
        />
        <HelpDialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
         {fullscreenCellIndex !== null && (
            <CellFullscreenPlayer 
                mediaCells={fullscreenMedia}
                initialIndex={fullscreenMedia.findIndex(cell => cell.originalIndex === fullscreenCellIndex)}
                onClose={() => setFullscreenCellIndex(null)}
                updateGridState={updateGridState}
            />
        )}
    </div>
    </TooltipProvider>
  );
}

    