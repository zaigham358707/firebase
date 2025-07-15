"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  VisuallyHidden,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile, FavPart } from "@/types";
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Clock,
  Scissors,
  X,
} from "lucide-react";

interface VideoPlayerProps {
  media: MediaFile;
  onClose: () => void;
  onMarkClip: (clip: Omit<FavPart, 'id'>) => void;
}

export function VideoPlayer({ media, onClose, onMarkClip }: VideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const playerRef = React.useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [volume, setVolume] = React.useState(1);
  const [playbackRate, setPlaybackRate] = React.useState(1);
  const [progress, setProgress] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);
  const controlsTimeoutRef = React.useRef<NodeJS.Timeout>();

  const { toast } = useToast();

  React.useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const updateProgress = () => {
        if (!video.seeking) {
          setProgress(video.currentTime / video.duration);
        }
      };
      const setVideoDuration = () => {
        if (video.duration) {
          setDuration(video.duration);
        }
      };

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      video.addEventListener("timeupdate", updateProgress);
      video.addEventListener("loadedmetadata", setVideoDuration);
      video.addEventListener("durationchange", setVideoDuration);
      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);
      
      video.play().catch(() => setIsPlaying(false)); // Autoplay might be blocked

      return () => {
        video.removeEventListener("timeupdate", updateProgress);
        video.removeEventListener("loadedmetadata", setVideoDuration);
        video.removeEventListener("durationchange", setVideoDuration);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
      };
    }
  }, [media.url]);

  const hideControls = React.useCallback(() => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
        if(isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);
  
  React.useEffect(() => {
    hideControls();
    return () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    }
  }, [isPlaying, hideControls]);
  
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const togglePlay = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  }, []);

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (videoRef.current) videoRef.current.volume = newVolume;
  };

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  };

  const handleProgressChange = (value: number[]) => {
    const newProgress = value[0];
    if (videoRef.current && duration > 0) {
      videoRef.current.currentTime = newProgress * duration;
    }
    setProgress(newProgress);
  };
  
  const toggleFullscreen = () => {
    const playerElement = playerRef.current;
    if (!playerElement) return;

    if (!document.fullscreenElement) {
      playerElement.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const playerVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: "spring", damping: 25, stiffness: 120 } },
    exit: { scale: 0.8, opacity: 0, transition: { duration: 0.15 } },
  };
  
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds <= 0) return "00:00";
    const date = new Date(timeInSeconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, "0");
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, "0")}:${ss}`;
    }
    return `${mm}:${ss}`;
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-none w-full h-full flex items-center justify-center">
        <>
          <DialogTitle asChild>
            <VisuallyHidden>{media.title}</VisuallyHidden>
          </DialogTitle>
          <motion.div
            ref={playerRef}
            variants={playerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-4xl aspect-video group bg-black rounded-lg overflow-hidden shadow-2xl"
            onMouseMove={() => {
              setShowControls(true);
              hideControls();
            }}
            onMouseLeave={() => {
              if (isPlaying) hideControls();
            }}
          >
            <video
              ref={videoRef}
              src={media.url}
              className="w-full h-full"
              onClick={togglePlay}
              onDoubleClick={toggleFullscreen}
            />
            <motion.div
              animate={{ opacity: showControls ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"
            >
              <div className="absolute top-2 right-2 z-10 pointer-events-auto">
                  <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20 hover:text-white rounded-full">
                    <X />
                  </Button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 z-10 pointer-events-auto">
                <div className="flex flex-col gap-2">
                  <Slider
                    value={[progress]}
                    max={1}
                    step={0.001}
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
                        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={() => handleVolumeChange([volume > 0 ? 0 : 1])}>
                            {volume === 0 ? <VolumeX/> : volume < 0.5 ? <Volume1/> : <Volume2/>}
                        </Button>
                        <Slider
                          value={[volume]}
                          max={1}
                          step={0.01}
                          onValueChange={handleVolumeChange}
                          className="cursor-pointer"
                        />
                      </div>
                      <span className="text-xs font-mono">{formatTime(progress * duration)} / {formatTime(duration)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MarkClipPopover 
                        mediaId={media.id} 
                        currentTime={progress * duration}
                        onMarkClip={onMarkClip} 
                        toast={toast} 
                      />
                      <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full"><Clock /></Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-40 p-1">
                            {[0.5, 1, 1.5, 2].map(rate => (
                                <Button key={rate} variant="ghost" className={`w-full justify-start ${playbackRate === rate ? 'bg-accent' : ''}`} onClick={() => handlePlaybackRateChange(rate)}>{rate}x</Button>
                            ))}
                        </PopoverContent>
                      </Popover>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={toggleFullscreen}>
                        {isFullscreen ? <Minimize /> : <Maximize />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      </DialogContent>
    </Dialog>
  );
}

function MarkClipPopover({ mediaId, currentTime, onMarkClip, toast }: {mediaId: string, currentTime: number, onMarkClip: (clip: Omit<FavPart, 'id'>) => void, toast: any }) {
    const [title, setTitle] = React.useState("");
    const [startTime, setStartTime] = React.useState(currentTime);
    const [endTime, setEndTime] = React.useState(currentTime + 10);
    const [tags, setTags] = React.useState("");

    React.useEffect(() => {
        setStartTime(currentTime);
        if (endTime < currentTime) {
            setEndTime(currentTime + 10);
        }
    }, [currentTime, endTime]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onMarkClip({
            mediaId,
            title,
            startTime,
            endTime,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        });
        toast({ title: "Clip marked!", description: "The clip has been saved to your 'Fav Parts'." });
        setTitle("");
        setTags("");
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full"><Scissors /></Button>
            </PopoverTrigger>
            <PopoverContent>
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <h4 className="font-medium leading-none">Mark Clip</h4>
                    <p className="text-sm text-muted-foreground">Save a segment of this video.</p>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Cool part" required/>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                         <div className="grid gap-2">
                            <Label htmlFor="startTime">Start (s)</Label>
                            <Input id="startTime" type="number" value={startTime.toFixed(2)} onChange={(e) => setStartTime(parseFloat(e.target.value))} required/>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="endTime">End (s)</Label>
                            <Input id="endTime" type="number" value={endTime.toFixed(2)} onChange={(e) => setEndTime(parseFloat(e.target.value))} required/>
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., fun, tutorial"/>
                    </div>
                    <Button type="submit">Save Clip</Button>
                </form>
            </PopoverContent>
        </Popover>
    )
}

    
