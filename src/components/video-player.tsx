"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  clip: FavPart | null;
  onClose: () => void;
  onMarkClip: (clip: Omit<FavPart, 'id'>) => void;
}

export function VideoPlayer({ media, clip, onClose, onMarkClip }: VideoPlayerProps) {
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
        const currentTime = video.currentTime;
        setProgress(currentTime);

        if (clip && currentTime >= clip.endTime) {
          video.currentTime = clip.startTime;
          video.play();
        }
      };
      
      const setVideoDuration = () => {
        if (video.duration && isFinite(video.duration)) {
          setDuration(video.duration);
          if (clip) {
            video.currentTime = clip.startTime;
          }
        }
      };

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      video.addEventListener("timeupdate", updateProgress);
      video.addEventListener("loadedmetadata", setVideoDuration);
      video.addEventListener("durationchange", setVideoDuration);
      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);
      
      video.play().catch(() => setIsPlaying(false));

      return () => {
        video.removeEventListener("timeupdate", updateProgress);
        video.removeEventListener("loadedmetadata", setVideoDuration);
        video.removeEventListener("durationchange", setVideoDuration);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
      };
    }
  }, [media.url, clip]);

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
    setProgress(newProgress);
    if (videoRef.current) {
        videoRef.current.currentTime = newProgress;
    }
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

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const playerVariants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: "spring", damping: 30, stiffness: 200 } },
    exit: { scale: 0.9, opacity: 0, transition: { duration: 0.15 } },
  };
  
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const date = new Date(0);
    date.setSeconds(timeInSeconds);
    const timeString = date.toISOString().substr(11, 8);
    return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
  };

  return (
    <motion.div
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onMouseMove={() => {
        setShowControls(true);
        hideControls();
      }}
      onClick={onClose}
    >
        <motion.div
            ref={playerRef}
            variants={playerVariants}
            className="relative w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
        >
            <video
              ref={videoRef}
              src={media.url}
              className="max-w-[100vw] max-h-[100vh] object-contain"
              onClick={togglePlay}
              onDoubleClick={toggleFullscreen}
              loop={!!clip}
            />
            <AnimatePresence>
            {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"
            >
              <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                  <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20 hover:text-white rounded-full">
                    <X />
                  </Button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 z-10 pointer-events-auto">
                <div className="flex flex-col gap-2">
                  <Slider
                    value={[progress]}
                    min={clip ? clip.startTime : 0}
                    max={clip ? clip.endTime : duration || 1}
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
                      <span className="text-xs font-mono">{formatTime(progress)} / {formatTime(clip ? clip.endTime : duration)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!clip && <MarkClipPopover 
                        media={media} 
                        currentTime={progress}
                        onMarkClip={onMarkClip} 
                        toast={toast} 
                      />}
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
            )}
            </AnimatePresence>
        </motion.div>
    </motion.div>
  );
}

function MarkClipPopover({ media, currentTime, onMarkClip, toast }: {media: MediaFile, currentTime: number, onMarkClip: (clip: Omit<FavPart, 'id'>) => void, toast: any }) {
    const [title, setTitle] = React.useState(media.title);
    const [startTime, setStartTime] = React.useState(currentTime);
    const [endTime, setEndTime] = React.useState(currentTime + 10);
    const [tags, setTags] = React.useState("");

    React.useEffect(() => {
        setTitle(media.title);
    }, [media.title])

    React.useEffect(() => {
        setStartTime(currentTime);
        if (endTime < currentTime) {
            setEndTime(currentTime + 10);
        }
    }, [currentTime, endTime]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onMarkClip({
            mediaId: media.id,
            title,
            startTime,
            endTime,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        });
        toast({ title: "Clip marked!", description: "The clip has been saved to your 'Fav Parts'." });
        setTitle(media.title);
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
