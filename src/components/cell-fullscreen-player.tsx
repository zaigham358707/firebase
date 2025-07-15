
"use client"

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Pause, Play, Volume2, Volume1, VolumeX, Maximize, Minimize, X, ChevronLeft, ChevronRight, Link, Home, Settings } from "lucide-react";
import type { VideoCellState } from "@/types";
import { cn } from "@/lib/utils";
import { VideoCellPopover } from "./video-cell-popover";

interface CellFullscreenPlayerProps {
    mediaCells: (VideoCellState & { originalIndex: number })[];
    initialIndex: number;
    onClose: () => void;
    updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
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

export function CellFullscreenPlayer({ mediaCells, initialIndex, onClose, updateGridState, handleSyncAllToTime, onSnapshot }: CellFullscreenPlayerProps) {
    const [currentIndex, setCurrentIndex] = React.useState(initialIndex);
    const currentCell = mediaCells[currentIndex];
    
    const [isPlaying, setIsPlaying] = React.useState(currentCell.isPlaying);
    const [progress, setProgress] = React.useState(currentCell.progress);
    const [duration, setDuration] = React.useState(currentCell?.duration ?? 0);
    const [showControls, setShowControls] = React.useState(true);

    const videoRef = React.useRef<HTMLVideoElement>(null);
    const controlsTimeoutRef = React.useRef<NodeJS.Timeout>();
    
    const hideControls = React.useCallback(() => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    }, [isPlaying]);

    React.useEffect(() => {
        hideControls();
        return () => {
            if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        };
    }, [hideControls, currentIndex]);

    React.useEffect(() => {
        setIsPlaying(currentCell.isPlaying);
        setProgress(currentCell.progress);
    }, [currentIndex, currentCell.isPlaying, currentCell.progress])

    const navigate = (direction: 'next' | 'prev') => {
        const newIndex = direction === 'next'
            ? (currentIndex + 1) % mediaCells.length
            : (currentIndex - 1 + mediaCells.length) % mediaCells.length;
        setCurrentIndex(newIndex);
    };
    
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') navigate('next');
            if (e.key === 'ArrowLeft') navigate('prev');
            if (e.key === 'Escape') onClose();
            if (e.key === ' ') {
                e.preventDefault();
                togglePlay();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIndex, mediaCells.length]);

    React.useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleLoadedMetadata = () => setDuration(video.duration);
        const handleTimeUpdate = () => setProgress(video.currentTime);
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);

        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('play', handlePlay);
        video.addEventListener('pause', handlePause);

        if (video.currentTime !== progress) {
          video.currentTime = progress;
        }
        if (isPlaying) video.play().catch(console.error);
        else video.pause();
        
        return () => {
            video.removeEventListener('loadedmetadata', handleLoadedMetadata);
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('play', handlePlay);
            video.removeEventListener('pause', handlePause);
            updateGridState(currentCell.originalIndex, { progress: video.currentTime, isPlaying: !video.paused });
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIndex, currentCell.originalIndex]);

    const togglePlay = () => {
        const video = videoRef.current;
        if (video) {
            if (video.paused) video.play();
            else video.pause();
        }
    }

    const handleProgressChange = (value: number[]) => {
        if (videoRef.current) videoRef.current.currentTime = value[0];
        setProgress(value[0]);
    };

    const handleVolumeChange = (value: number[]) => {
        const newVolume = value[0];
        updateGridState(currentCell.originalIndex, { volume: newVolume, isMuted: newVolume === 0 });
    };

    const toggleMute = () => {
        updateGridState(currentCell.originalIndex, { isMuted: !currentCell.isMuted });
    };

    const handleSetStartTime = () => {
        updateGridState(currentCell.originalIndex, { startTime: progress });
    };

    const handleSync = () => {
        handleSyncAllToTime(progress);
    };

    if (!currentCell?.media) return null;
    const { transform, aspectRatio, isLooping, isMuted, volume } = currentCell;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black"
            onMouseMove={() => {
                setShowControls(true);
                hideControls();
            }}
            onMouseLeave={() => hideControls()}
        >
            <AnimatePresence mode="wait">
                <motion.video
                    key={currentCell.media.id}
                    ref={videoRef}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    src={currentCell.media.url}
                    className={cn("w-full h-full", {
                        'object-contain': aspectRatio === 'contain',
                        'object-cover': aspectRatio === 'cover',
                        'object-fill': aspectRatio === 'fill',
                    })}
                    style={{
                        transform: `rotate(${transform.rotate}deg) skew(${transform.skew}deg) scale(${transform.scale}) translateX(${transform.translateX}px) translateY(${transform.translateY}px) scaleX(${transform.flipX ? -1 : 1})`,
                    }}
                    muted={isMuted}
                    loop={isLooping}
                    onClick={togglePlay}
                />
            </AnimatePresence>

             <AnimatePresence>
                {showControls && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 pointer-events-none"
                    >
                        <div className="absolute top-4 left-4 text-white bg-black/30 backdrop-blur-sm rounded-lg p-2 pointer-events-auto">
                           <h3 className="font-bold">{currentCell.media.title}</h3>
                           <p className="text-sm opacity-80">Slot {currentCell.originalIndex + 1}</p>
                        </div>

                        <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                            <Button variant="ghost" size="icon" onClick={onClose} className="text-white bg-black/30 hover:bg-black/60 rounded-full">
                                <X />
                            </Button>
                        </div>
                        
                        {mediaCells.length > 1 && (
                            <>
                            <div className="absolute inset-y-0 left-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center" onClick={() => navigate('prev')}>
                                <Button variant="ghost" size="icon" className="ml-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ChevronLeft className="w-8 h-8"/>
                                </Button>
                            </div>
                            <div className="absolute inset-y-0 right-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center justify-end" onClick={() => navigate('next')}>
                                <Button variant="ghost" size="icon" className="mr-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ChevronRight className="w-8 h-8"/>
                                </Button>
                            </div>
                            </>
                        )}
                        
                        <div className="absolute bottom-4 left-4 right-4 z-10 bg-black/30 backdrop-blur-sm rounded-lg p-2 flex flex-col gap-2 shadow-lg pointer-events-auto">
                             <Slider
                                value={[progress]}
                                min={currentCell.startTime}
                                max={duration || 1}
                                step={0.1}
                                onValueChange={handleProgressChange}
                                className="h-1.5 cursor-pointer"
                            />
                            <div className="flex justify-between items-center text-white">
                                <div className="flex items-center gap-4">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={togglePlay}
                                    className="text-white hover:bg-white/20 hover:text-white rounded-full"
                                >
                                    {isPlaying ? <Pause className="fill-white" /> : <Play className="fill-white" />}
                                </Button>
                                <div className="flex items-center gap-2 w-32">
                                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={toggleMute}>
                                        {isMuted || volume === 0 ? <VolumeX/> : volume < 0.5 ? <Volume1/> : <Volume2/>}
                                    </Button>
                                    <Slider
                                    value={[isMuted ? 0 : volume]}
                                    max={1}
                                    step={0.01}
                                    onValueChange={handleVolumeChange}
                                    className="cursor-pointer"
                                    />
                                </div>
                                <span className="text-xs font-mono">{formatTime(progress)} / {formatTime(duration)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={handleSetStartTime}>
                                        <Home />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={handleSync}>
                                        <Link />
                                    </Button>
                                    <VideoCellPopover
                                        index={currentCell.originalIndex}
                                        cellState={currentCell}
                                        updateGridState={updateGridState}
                                        onSnapshot={() => onSnapshot(currentCell.originalIndex)}
                                        inFullscreen
                                    />
                                     <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={onClose}>
                                        <Minimize />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

    