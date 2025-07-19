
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
  Scissors,
  X,
  Settings,
  Repeat,
  PictureInPicture,
  HelpCircle,
  SkipBack,
  SkipForward,
  PlayCircle,
  MousePointerClick,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  Video,
} from "lucide-react";
import { Switch } from "./ui/switch";
import { HelpDialog } from "./help-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";


interface VideoPlayerSettings {
    autoplay: boolean;
    startMuted: boolean;
    defaultVolume: number;
    loop: boolean;
    defaultPlaybackRate: number;
    seekSeconds: number;
    onClipEnd: 'replay' | 'pause' | 'loop';
    showTitle: boolean;
    showSkipButtons: boolean;
    showPipButton: boolean;
    showSettingsButton: boolean;
    showHelpButton: boolean;
    showClipButton: boolean;
    autoHideControls: boolean;
    autoHideDelay: number;
    enableSwipeSeek: boolean;
    enableDoubleClickFullscreen: boolean;
    enableSingleClickPlayPause: boolean;
    enableScrollToAdjustVolume: boolean;
    rememberVolume: boolean;
}

const defaultPlayerSettings: VideoPlayerSettings = {
    autoplay: true,
    startMuted: false,
    defaultVolume: 1,
    loop: false,
    defaultPlaybackRate: 1,
    seekSeconds: 10,
    onClipEnd: 'replay',
    showTitle: true,
    showSkipButtons: true,
    showPipButton: true,
    showSettingsButton: true,
    showHelpButton: true,
    showClipButton: true,
    autoHideControls: true,
    autoHideDelay: 3000,
    enableSwipeSeek: true,
    enableDoubleClickFullscreen: true,
    enableSingleClickPlayPause: true,
    enableScrollToAdjustVolume: true,
    rememberVolume: true,
}


interface VideoPlayerProps {
  media: MediaFile;
  clip: FavPart | null;
  onClose: () => void;
  onMarkClip: (clip: Omit<FavPart, 'id'>) => void;
}

type FeedbackIconType = 'play' | 'pause' | 'seekForward' | 'seekBackward' | 'volumeUp' | 'volumeDown';

const VideoPlayerComponent = ({ media, clip, onClose, onMarkClip }: VideoPlayerProps) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const playerRef = React.useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [volume, setVolume] = React.useState(1);
  const [isMuted, setIsMuted] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);
  const [isHelpOpen, setIsHelpOpen] = React.useState(false);
  const [isPip, setIsPip] = React.useState(false);
  const controlsTimeoutRef = React.useRef<NodeJS.Timeout>();
  const [settings, setSettings] = React.useState<VideoPlayerSettings>(() => {
    if (typeof window === 'undefined') return defaultPlayerSettings;
    try {
        const savedSettings = localStorage.getItem('videoPlayerSettings');
        return savedSettings ? { ...defaultPlayerSettings, ...JSON.parse(savedSettings) } : defaultPlayerSettings;
    } catch (error) {
        console.error("Failed to load settings from localStorage", error);
        return defaultPlayerSettings;
    }
  });
  
  const [feedbackIcon, setFeedbackIcon] = React.useState<FeedbackIconType | null>(null);
  const feedbackTimeoutRef = React.useRef<NodeJS.Timeout>();

  const isSeekingWithSwipe = React.useRef(false);
  const swipeSeekStartTime = React.useRef(0);
  const hasDragged = React.useRef(false);


  const { toast } = useToast();

  React.useEffect(() => {
    // When the player mounts, disable scrolling on the body
    document.body.style.overflow = 'hidden';
    
    // When the player unmounts, re-enable scrolling
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem('videoPlayerSettings', JSON.stringify(settings));
    } catch (error) {
        console.error("Failed to save settings to localStorage", error);
    }
  }, [settings]);

   const showFeedback = (icon: FeedbackIconType, duration = 800) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedbackIcon(icon);
    feedbackTimeoutRef.current = setTimeout(() => {
      setFeedbackIcon(null);
    }, duration);
  };

  React.useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const updateProgress = () => {
        if (isSeekingWithSwipe.current) return;
        const currentTime = video.currentTime;
        setProgress(currentTime);

        if (clip && currentTime >= clip.endTime) {
          switch(settings.onClipEnd) {
            case 'replay':
              video.currentTime = clip.startTime;
              if (video.paused) video.play().catch(console.error);
              break;
            case 'loop':
              video.currentTime = clip.startTime;
              if (video.paused) video.play().catch(console.error);
              break;
            case 'pause':
               video.pause();
               break;
          }
        }
      };
      
      const setVideoDuration = () => {
        if (video.duration && isFinite(video.duration)) {
          setDuration(video.duration);
          if (clip) {
            video.currentTime = clip.startTime;
            setProgress(clip.startTime);
          }
        }
      };

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleEnterPip = () => setIsPip(true);
      const handleLeavePip = () => setIsPip(false);

      video.addEventListener("timeupdate", updateProgress);
      video.addEventListener("loadedmetadata", setVideoDuration);
      video.addEventListener("durationchange", setVideoDuration);
      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);
      video.addEventListener("enterpictureinpicture", handleEnterPip);
      video.addEventListener("leavepictureinpicture", handleLeavePip);
      
      if (settings.autoplay) {
        video.play().catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(false);
      }
      
      video.loop = settings.loop;
      video.playbackRate = settings.defaultPlaybackRate;
      video.muted = settings.startMuted;
      setIsMuted(settings.startMuted);

      if (settings.rememberVolume) {
        const savedVolume = localStorage.getItem('videoPlayerVolume');
        if (savedVolume) {
          setVolume(parseFloat(savedVolume));
        }
      }

      return () => {
        video.removeEventListener("timeupdate", updateProgress);
        video.removeEventListener("loadedmetadata", setVideoDuration);
        video.removeEventListener("durationchange", setVideoDuration);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
        video.removeEventListener("enterpictureinpicture", handleEnterPip);
        video.removeEventListener("leavepictureinpicture", handleLeavePip);
      };
    }
  }, [media.url, clip, settings.autoplay, settings.loop, settings.defaultPlaybackRate, settings.startMuted, settings.onClipEnd, settings.rememberVolume]);

  const hideControls = React.useCallback(() => {
    if (!settings.autoHideControls) {
      setShowControls(true);
      return;
    }
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
        if(isPlaying) setShowControls(false);
    }, settings.autoHideDelay);
  }, [isPlaying, settings.autoHideControls, settings.autoHideDelay]);
  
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
  
  React.useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      const effectiveVolume = isMuted ? 0 : volume;
      if (video.volume !== effectiveVolume) {
        video.volume = effectiveVolume;
      }
      if (settings.rememberVolume) {
          localStorage.setItem('videoPlayerVolume', String(volume));
      }
  }, [volume, isMuted, settings.rememberVolume])

  const togglePlay = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(console.error);
      showFeedback('play');
    } else {
      video.pause();
      showFeedback('pause');
    }
  }, []);

  const seek = React.useCallback((time: number) => {
    if(videoRef.current) {
      const clampedTime = Math.max(0, Math.min(duration, time));
      videoRef.current.currentTime = clampedTime;
      setProgress(clampedTime);
    }
  }, [duration]);

  const seekRelative = React.useCallback((offset: number) => {
    if(videoRef.current) {
      const newTime = videoRef.current.currentTime + offset;
      seek(newTime);
      showFeedback(offset > 0 ? 'seekForward' : 'seekBackward');
    }
  }, [seek]);

   const togglePip = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        } else if (document.pictureInPictureEnabled) {
            await video.requestPictureInPicture();
        }
    } catch (error) {
        console.error("PiP Error:", error);
        toast({
            variant: "destructive",
            title: "Picture-in-Picture Error",
            description: "Could not enter or exit Picture-in-Picture mode.",
        });
    }
  };
  
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      switch(e.key.toLowerCase()){
        case ' ': e.preventDefault(); togglePlay(); break;
        case 'm': e.preventDefault(); setIsMuted(m => !m); break;
        case 'f': e.preventDefault(); toggleFullscreen(); break;
        case 'arrowleft': e.preventDefault(); seekRelative(-settings.seekSeconds); break;
        case 'arrowright': e.preventDefault(); seekRelative(settings.seekSeconds); break;
        case 'p': if(settings.showPipButton) { e.preventDefault(); togglePip(); } break;
        case '?': if(settings.showHelpButton) { e.preventDefault(); setIsHelpOpen(o => !o); } break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, seekRelative, settings.seekSeconds, settings.showPipButton, settings.showHelpButton]);

  
  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleProgressChange = (value: number[]) => {
    seek(value[0]);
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
  
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === videoRef.current && settings.enableSwipeSeek && e.button === 0) {
        isSeekingWithSwipe.current = true;
        swipeSeekStartTime.current = e.clientX;
        hasDragged.current = false; 
        if (playerRef.current) playerRef.current.style.cursor = 'ew-resize';
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isSeekingWithSwipe.current || !videoRef.current) return;
    
    if (!hasDragged.current && Math.abs(e.clientX - swipeSeekStartTime.current) > 5) {
       hasDragged.current = true;
    }

    if (hasDragged.current) {
      const deltaX = e.clientX - swipeSeekStartTime.current;
      const seekAmount = (deltaX / playerRef.current!.clientWidth) * 30;
      const newTime = videoRef.current.currentTime + seekAmount;
      seek(newTime);
      swipeSeekStartTime.current = e.clientX; 
    }
  };
  
  const handleMouseUp = () => {
    if (isSeekingWithSwipe.current) {
        isSeekingWithSwipe.current = false;
        if (playerRef.current) playerRef.current.style.cursor = 'default';
    }
  };

  const clickTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const handleVideoClick = () => {
      if (hasDragged.current) return; 

      if (clickTimeout.current) {
          clearTimeout(clickTimeout.current);
          clickTimeout.current = null;
          if (settings.enableDoubleClickFullscreen) {
              toggleFullscreen();
          }
      } else {
          clickTimeout.current = setTimeout(() => {
              if (settings.enableSingleClickPlayPause) {
                  togglePlay();
              }
              clickTimeout.current = null;
          }, 250);
      }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!settings.enableScrollToAdjustVolume) return;
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newVolume = Math.max(0, Math.min(1, volume + delta));
    setVolume(newVolume);
    showFeedback(delta > 0 ? 'volumeUp' : 'volumeDown');
  }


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

  const feedbackIconMap: Record<FeedbackIconType, React.ReactNode> = {
    play: <Play className="w-12 h-12 fill-white" />,
    pause: <Pause className="w-12 h-12 fill-white" />,
    seekForward: <SkipForward className="w-12 h-12 fill-white" />,
    seekBackward: <SkipBack className="w-12 h-12 fill-white" />,
    volumeUp: <Volume2 className="w-12 h-12" />,
    volumeDown: <Volume1 className="w-12 h-12" />,
  };
  
  const clipStartPercent = clip ? (clip.startTime / duration) * 100 : 0;
  const clipEndPercent = clip ? (clip.endTime / duration) * 100 : 0;

  return (
    <>
    <motion.div
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onMouseMove={(e) => {
        handleMouseMove(e);
        if (!isSeekingWithSwipe.current) {
            setShowControls(true);
            hideControls();
        }
      }}
      onClick={(e) => {
          if (e.target === e.currentTarget) {
              onClose();
          }
      }}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}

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
              className={cn("max-w-[100vw] max-h-[100vh] object-contain w-full h-full", settings.enableSingleClickPlayPause && "cursor-pointer")}
              onClick={handleVideoClick}
              onContextMenu={(e) => e.preventDefault()}
            />
            
            <AnimatePresence>
              {feedbackIcon && (
                <motion.div
                  key="feedback-icon"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.5 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none text-white"
                >
                  <div className="bg-black/40 p-4 rounded-full">
                    {feedbackIconMap[feedbackIcon]}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
            {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"
            >
              {settings.showTitle && (
                <div className="absolute top-4 left-4 text-white bg-black/40 p-2 rounded-lg">
                  <h3 className="font-bold">{clip ? clip.title : media.title}</h3>
                  {clip && <p className="text-sm opacity-80">Playing clip from: {media.title}</p>}
                </div>
              )}

              <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                  <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20 hover:text-white rounded-full">
                    <X />
                  </Button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 z-10 pointer-events-auto">
                <div className="flex flex-col gap-2">
                  <div className="relative h-1.5 w-full group">
                    <Slider
                      value={[progress]}
                      min={0}
                      max={duration || 1}
                      step={0.1}
                      onValueChange={handleProgressChange}
                      className="h-full cursor-pointer"
                      onClick={(e) => e.stopPropagation()}
                    />
                    {clip && (
                       <div 
                         className="absolute top-0 h-full bg-primary/40 pointer-events-none"
                         style={{ left: `${clipStartPercent}%`, width: `${clipEndPercent - clipStartPercent}%` }}
                       >
                         <div className="absolute -left-1 -top-0.5 w-2 h-2.5 rounded-sm bg-primary" />
                         <div className="absolute -right-1 -top-0.5 w-2 h-2.5 rounded-sm bg-primary" />
                       </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-white">
                    <div className="flex items-center gap-4" onClick={e => e.stopPropagation()}>
                      {settings.showSkipButtons && <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); seekRelative(-settings.seekSeconds); }} className="text-white hover:bg-white/20 hover:text-white rounded-full"><SkipBack/></Button>}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                        className="text-white hover:bg-white/20 hover:text-white rounded-full"
                      >
                        {isPlaying ? <Pause className="fill-white" /> : <Play className="fill-white" />}
                      </Button>
                       {settings.showSkipButtons && <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); seekRelative(settings.seekSeconds); }} className="text-white hover:bg-white/20 hover:text-white rounded-full"><SkipForward/></Button>}
                      <Popover>
                        <PopoverTrigger asChild>
                           <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={e => e.stopPropagation()}>
                              {isMuted || volume === 0 ? <VolumeX/> : volume < 0.5 ? <Volume1/> : <Volume2/>}
                           </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-2 bg-black/50 border-neutral-700 -translate-y-2" onClick={e => e.stopPropagation()}>
                             <Slider
                                value={[isMuted ? 0 : volume]}
                                max={1}
                                step={0.01}
                                onValueChange={handleVolumeChange}
                                className="cursor-pointer w-24 h-2"
                             />
                        </PopoverContent>
                      </Popover>
                      <span className="text-xs font-mono">{formatTime(progress)} / {formatTime(duration)}</span>
                    </div>
                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                      {!clip && settings.showClipButton && <MarkClipPopover 
                        media={media} 
                        currentTime={progress}
                        onMarkClip={onMarkClip} 
                        toast={toast} 
                      />}
                      
                      {settings.showSettingsButton && (
                        <SettingsPopover settings={settings} setSettings={setSettings} onTogglePip={togglePip} isPip={isPip} onHelpClick={() => setIsHelpOpen(true)}>
                            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={e => e.stopPropagation()}><Settings /></Button>
                        </SettingsPopover>
                      )}

                      {settings.showHelpButton && <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={(e) => {e.stopPropagation(); setIsHelpOpen(true)}}><HelpCircle /></Button>}
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={(e) => {e.stopPropagation(); toggleFullscreen()}}>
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
    <HelpDialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </>
  );
}

export const VideoPlayer = React.memo(VideoPlayerComponent);


function MarkClipPopover({ media, currentTime, onMarkClip, toast }: {media: MediaFile, currentTime: number, onMarkClip: (clip: Omit<FavPart, 'id'>) => void, toast: any }) {
    const [title, setTitle] = React.useState(media.title);
    const [startTime, setStartTime] = React.useState(currentTime);
    const [endTime, setEndTime] = React.useState(currentTime + 10);
    const [tags, setTags] = React.useState("");
    const [isOpen, setIsOpen] = React.useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setStartTime(currentTime);
            setTitle(media.title);
            if (endTime < currentTime) {
                setEndTime(currentTime + 10);
            }
        } else {
             setTags("");
        }
    }, [currentTime, isOpen, media.title, endTime]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onMarkClip({
            mediaId: media.id,
            title,
            startTime,
            endTime,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        });
        toast({ title: "Clip marked!", description: "The clip has been saved to your 'Favorite Clips'." });
        setIsOpen(false);
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white rounded-full" onClick={(e) => e.stopPropagation()}><Scissors /></Button>
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-80 bg-black/60 border-neutral-700 text-white backdrop-blur-md" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="space-y-2">
                        <h4 className="font-medium leading-none">Mark New Clip</h4>
                        <p className="text-sm text-muted-foreground">Save a segment of this video.</p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Cool part" required/>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                         <div className="grid gap-2">
                            <Label htmlFor="startTime">Start (s)</Label>
                            <Input id="startTime" type="number" step="0.01" value={startTime.toFixed(2)} onChange={(e) => setStartTime(parseFloat(e.target.value))} required/>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="endTime">End (s)</Label>
                            <Input id="endTime" type="number" step="0.01" value={endTime.toFixed(2)} onChange={(e) => setEndTime(parseFloat(e.target.value))} required/>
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

function SettingsPopover({ children, settings, setSettings, onTogglePip, isPip, onHelpClick }: { children: React.ReactNode, settings: VideoPlayerSettings, setSettings: (settings: VideoPlayerSettings) => void, onTogglePip: () => void, isPip: boolean, onHelpClick: () => void }) {
    
    const handleSettingChange = <K extends keyof VideoPlayerSettings>(key: K, value: VideoPlayerSettings[K]) => {
        setSettings({ ...settings, [key]: value });
    };

    return (
        <Popover>
            <PopoverTrigger asChild>{children}</PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-80 p-0 bg-black/60 border-neutral-700 text-white backdrop-blur-md" onClick={e => e.stopPropagation()}>
                <div className="p-3">
                    <h4 className="font-medium leading-none">Player Settings</h4>
                    <p className="text-sm text-muted-foreground">Customize your viewing experience.</p>
                </div>
                <Accordion type="multiple" defaultValue={['playback']} className="w-full">
                    <AccordionItem value="playback">
                         <AccordionTrigger className="px-3 text-sm"><div className="flex items-center gap-2"><PlayCircle className="h-4 w-4"/>Playback</div></AccordionTrigger>
                         <AccordionContent className="px-3 pb-3 space-y-4">
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Autoplay</Label>
                                <Switch checked={settings.autoplay} onCheckedChange={(val) => handleSettingChange('autoplay', val)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Loop</Label>
                                <Switch checked={settings.loop} onCheckedChange={(val) => handleSettingChange('loop', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Start Muted</Label>
                                <Switch checked={settings.startMuted} onCheckedChange={(val) => handleSettingChange('startMuted', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Remember Volume</Label>
                                <Switch checked={settings.rememberVolume} onCheckedChange={(val) => handleSettingChange('rememberVolume', val)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Playback Speed</Label>
                                <Slider value={[settings.defaultPlaybackRate]} onValueChange={(val) => handleSettingChange('defaultPlaybackRate', val[0])} min={0.25} max={2} step={0.25} />
                            </div>
                            <div className="space-y-2">
                                <Label>Default Volume</Label>
                                <Slider value={[settings.defaultVolume]} onValueChange={(val) => handleSettingChange('defaultVolume', val[0])} max={1} step={0.1} />
                            </div>
                            <div className="space-y-2">
                                <Label>Seek Seconds</Label>
                                <Slider value={[settings.seekSeconds]} onValueChange={(val) => handleSettingChange('seekSeconds', val[0])} min={1} max={30} step={1} />
                            </div>
                         </AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="interface">
                         <AccordionTrigger className="px-3 text-sm"><div className="flex items-center gap-2"><Settings className="h-4 w-4"/>Interface</div></AccordionTrigger>
                         <AccordionContent className="px-3 pb-3 grid grid-cols-2 gap-4">
                            <div className="flex items-center justify-between col-span-2">
                                <Label className="font-normal">Auto-hide Controls</Label>
                                <Switch checked={settings.autoHideControls} onCheckedChange={(val) => handleSettingChange('autoHideControls', val)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Title</Label>
                                <Switch checked={settings.showTitle} onCheckedChange={(val) => handleSettingChange('showTitle', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Skip Buttons</Label>
                                <Switch checked={settings.showSkipButtons} onCheckedChange={(val) => handleSettingChange('showSkipButtons', val)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Clip Button</Label>
                                <Switch checked={settings.showClipButton} onCheckedChange={(val) => handleSettingChange('showClipButton', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">PiP Button</Label>
                                <Switch checked={settings.showPipButton} onCheckedChange={(val) => handleSettingChange('showPipButton', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Settings Btn</Label>
                                <Switch checked={settings.showSettingsButton} onCheckedChange={(val) => handleSettingChange('showSettingsButton', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Help Button</Label>
                                <Switch checked={settings.showHelpButton} onCheckedChange={(val) => handleSettingChange('showHelpButton', val)} />
                            </div>
                            {settings.showPipButton && (
                                <div className="flex items-center justify-between">
                                    <Label className="font-normal">Picture-in-Picture</Label>
                                    <Switch checked={isPip} onCheckedChange={onTogglePip} />
                                </div>
                            )}
                         </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="gestures">
                         <AccordionTrigger className="px-3 text-sm"><div className="flex items-center gap-2"><MousePointerClick className="h-4 w-4"/>Gestures</div></AccordionTrigger>
                         <AccordionContent className="px-3 pb-3 space-y-4">
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Single Click Play/Pause</Label>
                                <Switch checked={settings.enableSingleClickPlayPause} onCheckedChange={(val) => handleSettingChange('enableSingleClickPlayPause', val)} />
                            </div>
                             <div className="flex items-center justify-between">
                                <Label className="font-normal">Scroll to Adjust Volume</Label>
                                <Switch checked={settings.enableScrollToAdjustVolume} onCheckedChange={(val) => handleSettingChange('enableScrollToAdjustVolume', val)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Swipe to Seek</Label>
                                <Switch checked={settings.enableSwipeSeek} onCheckedChange={(val) => handleSettingChange('enableSwipeSeek', val)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="font-normal">Double-click Fullscreen</Label>
                                <Switch checked={settings.enableDoubleClickFullscreen} onCheckedChange={(val) => handleSettingChange('enableDoubleClickFullscreen', val)} />
                            </div>
                         </AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="quality">
                         <AccordionTrigger className="px-3 text-sm"><div className="flex items-center gap-2"><Video className="h-4 w-4"/>Quality</div></AccordionTrigger>
                         <AccordionContent className="px-3 pb-3 space-y-4">
                            <p className="text-xs text-muted-foreground">Resolution switching is not available for local files.</p>
                            <Select defaultValue="auto" disabled>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="auto">Auto</SelectItem>
                                    <SelectItem value="1080">1080p</SelectItem>
                                    <SelectItem value="720">720p</SelectItem>
                                    <SelectItem value="480">480p</SelectItem>
                                </SelectContent>
                            </Select>
                         </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="keyboard">
                         <AccordionTrigger className="px-3 text-sm" onClick={(e) => {e.preventDefault(); onHelpClick();}}>
                             <div className="flex items-center gap-2"><Keyboard className="h-4 w-4"/>Keyboard Shortcuts</div>
                         </AccordionTrigger>
                    </AccordionItem>
                </Accordion>
            </PopoverContent>
        </Popover>
    )
}
