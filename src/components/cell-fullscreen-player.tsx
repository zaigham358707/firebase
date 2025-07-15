
"use client"

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Pause, Play, Volume2, Volume1, VolumeX, Maximize, Minimize, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { VideoCellState } from "@/types";
import { cn } from "@/lib/utils";

interface CellFullscreenPlayerProps {
    mediaCells: (VideoCellState & { originalIndex: number })[];
    initialIndex: number;
    onClose: () => void;
    updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
}

const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const date = new Date(0);
    date.setSeconds(timeInSeconds);
    const timeString = date.toISOString().substr(11, 8);
    return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
};

export function CellFullscreenPlayer({ mediaCells, initialIndex, onClose, updateGridState }: CellFullscreenPlayerProps) {
    const [currentIndex, setCurrentIndex] = React.useState(initialIndex);
    const currentCell = mediaCells[currentIndex];
    
    const [isPlaying, setIsPlaying] = React.useState(currentCell?.isPlaying ?? true);
    const [volume, setVolume] = React.useState(currentCell?.volume ?? 1);
    const [isMuted, setIsMuted] = React.useState(currentCell?.isMuted ?? false);
    const [progress, setProgress] = React.useState(currentCell?.progress ?? 0);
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

    const navigate = (direction: 'next' | 'prev') => {
        const newIndex = direction === 'next'
            ? (currentIndex + 1) % mediaCells.length
            : (currentIndex - 1 + mediaCells.length) % mediaCells.length;
        
        // Save current progress before switching
        if (videoRef.current) {
            updateGridState(currentCell.originalIndex, { progress: videoRef.current.currentTime });
        }
        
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
    }, [currentIndex, mediaCells.length]);

    React.useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleLoadedMetadata = () => {
            setDuration(video.duration);
            video.currentTime = currentCell.progress;
            if(isPlaying) video.play().catch(console.error);
        };

        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('timeupdate', () => setProgress(video.currentTime));

        return () => {
            video.removeEventListener('loadedmetadata', handleLoadedMetadata);
            // eslint-disable-next-line react-hooks/exhaustive-deps
            video.removeEventListener('timeupdate', () => setProgress(video.currentTime));
        };
    }, [currentIndex, currentCell.progress, isPlaying]);

    const togglePlay = () => setIsPlaying(p => !p);

    const handleProgressChange = (value: number[]) => {
        if (videoRef.current) videoRef.current.currentTime = value[0];
    };

    const handleVolumeChange = (value: number[]) => {
        const newVolume = value[0];
        setVolume(newVolume);
        if (videoRef.current) videoRef.current.volume = newVolume;
        if (newVolume > 0 && isMuted) setIsMuted(false);
    };

    if (!currentCell?.media) return null;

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
                        'object-contain': currentCell.aspectRatio === 'contain',
                        'object-cover': currentCell.aspectRatio === 'cover',
                        'object-fill': currentCell.aspectRatio === 'fill',
                    })}
                    style={{
                        transform: `rotate(${currentCell.transform.rotate}deg) skew(${currentCell.transform.skew}deg) scale(${currentCell.transform.scale}) translateX(${currentCell.transform.translateX}px) translateY(${currentCell.transform.translateY}px) scaleX(${currentCell.transform.flipX ? -1 : 1})`,
                    }}
                    autoPlay={isPlaying}
                    muted={isMuted}
                    loop={currentCell.isLooping}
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
                                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={() => setIsMuted(!isMuted)}>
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
                                <div className="flex items-center gap-2">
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

    