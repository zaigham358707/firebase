"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogTitle,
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
  FastForward,
  Clock,
  Captions,
  Scissors,
  X,
} from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface VideoPlayerProps {
  media: MediaFile;
  onClose: () => void;
  onMarkClip: (clip: Omit<FavPart, 'id'>) => void;
}

export function VideoPlayer({ media, onClose, onMarkClip }: VideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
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
        setProgress(video.currentTime / video.duration);
      };
      const setVideoDuration = () => {
        setDuration(video.duration);
      };
      video.addEventListener("timeupdate", updateProgress);
      video.addEventListener("loadedmetadata", setVideoDuration);
      return () => {
        video.removeEventListener("timeupdate", updateProgress);
        video.removeEventListener("loadedmetadata", setVideoDuration);
      };
    }
  }, []);

  const hideControls = () => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
        if(isPlaying) setShowControls(false);
    }, 3000);
  };
  
  React.useEffect(() => {
    hideControls();
    return () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    }
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying((p) => !p);

  React.useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play();
      else videoRef.current.pause();
    }
  }, [isPlaying]);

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
    if (videoRef.current) {
      videoRef.current.currentTime = value[0] * duration;
    }
  };
  
  const toggleFullscreen = () => {
    const playerElement = document.getElementById("video-player-container");
    if (!playerElement) return;

    if (!document.fullscreenElement) {
      playerElement.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="p-0 border-0 max-w-4xl bg-black/80 backdrop-blur-md" id="video-player-container">
        <DialogTitle asChild>
            <VisuallyHidden>{media.title}</VisuallyHidden>
        </DialogTitle>
        <div 
          className="relative aspect-video w-full group"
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
            autoPlay
            onClick={togglePlay}
          />
          <AnimatePresence>
          {showControls &&
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30 pointer-events-none"
            >
              <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                 <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20 hover:text-white">
                    <X />
                 </Button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 z-10 pointer-events-auto">
                <div className="flex flex-col gap-2">
                  <Slider
                    value={[progress]}
                    max={1}
                    step={0.01}
                    onValueChange={handleProgressChange}
                  />
                  <div className="flex justify-between items-center text-white">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={togglePlay}
                        className="text-white hover:bg-white/20 hover:text-white"
                      >
                        {isPlaying ? <Pause /> : <Play />}
                      </Button>
                      <div className="flex items-center gap-2 w-32">
                        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white">
                            {volume === 0 ? <VolumeX/> : volume < 0.5 ? <Volume1/> : <Volume2/>}
                        </Button>
                        <Slider
                          value={[volume]}
                          max={1}
                          step={0.01}
                          onValueChange={handleVolumeChange}
                        />
                      </div>
                      <span className="text-xs">{new Date(progress * duration * 1000).toISOString().substr(14, 5)} / {new Date(duration * 1000).toISOString().substr(14, 5)}</span>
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
                           <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white"><Clock /></Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-40">
                            {[0.5, 1, 1.5, 2].map(rate => (
                                <Button key={rate} variant="ghost" className={`w-full justify-start ${playbackRate === rate ? 'bg-accent' : ''}`} onClick={() => handlePlaybackRateChange(rate)}>{rate}x</Button>
                            ))}
                        </PopoverContent>
                      </Popover>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white" onClick={toggleFullscreen}>
                        {isFullscreen ? <Minimize /> : <Maximize />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          }
          </AnimatePresence>
        </div>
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
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white"><Scissors /></Button>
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
