
"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile, FavPart, VideoPlayerSettings } from "@/types";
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
  PictureInPicture,
  HelpCircle,
  SkipBack,
  SkipForward,
  Clock,
  Link,
  Unlink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { HelpDialog } from "./help-dialog";
import { cn } from "@/lib/utils";
import { PlayerSettingsDialog } from "./player-settings-dialog";
import { Progress } from "./ui/progress";


const defaultPlayerSettings: VideoPlayerSettings = {
    autoplay: true,
    startMuted: false,
    defaultVolume: 1,
    loop: false,
    defaultPlaybackRate: 1,
    seekSeconds: 10,
    onClipEnd: 'replay',
    controlBarSize: 'medium',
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
    resumePlayback: true,
}


interface VideoPlayerProps {
  mediaFiles: MediaFile[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  clip: FavPart | null;
  onClose: () => void;
  onMarkClip: (clip: Omit<FavPart, 'id'>) => void;
  onProgressUpdate: (mediaId: string, progress: number) => void;
}

type FeedbackType = {
    id: number;
    icon: 'play' | 'pause' | 'seekForward' | 'seekBackward';
    position?: 'center' | 'top-left';
} | {
    id: number;
    icon: 'volume';
    value: number;
    position?: 'center' | 'top-left';
} | {
    id: number;
    icon: 'seek';
    value: number;
    duration: number;
    position?: 'center' | 'top-left';
};


const VideoPlayerComponent = ({ mediaFiles, currentIndex, onIndexChange, clip, onClose, onMarkClip, onProgressUpdate }: VideoPlayerProps) => {
  const media = mediaFiles[currentIndex];
  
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
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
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
  
  const [feedback, setFeedback] = React.useState<FeedbackType | null>(null);
  const feedbackTimeoutRef = React.useRef<NodeJS.Timeout>();
  
  const [showResumePrompt, setShowResumePrompt] = React.useState(false);
  const resumePromptTimeoutRef = React.useRef<NodeJS.Timeout>();

  const isSeekingWithSwipe = React.useRef(false);
  const swipeSeekStartTime = React.useRef(0);
  const hasDragged = React.useRef(false);
  const clickTimeout = React.useRef<NodeJS.Timeout | null>(null);

  // State for clip marking
  const [isMarkingClip, setIsMarkingClip] = React.useState(false);
  const [clipRange, setClipRange] = React.useState([0, 10]);
  const [isBoundToClip, setIsBoundToClip] = React.useState(!!clip);


  const { toast } = useToast();

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleBeforeUnload = () => {
        if (videoRef.current && onProgressUpdate) {
            onProgressUpdate(media.id, videoRef.current.currentTime);
        }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.body.style.overflow = 'auto';
      if (videoRef.current && onProgressUpdate) {
        onProgressUpdate(media.id, videoRef.current.currentTime);
      }
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [media.id, onProgressUpdate]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem('videoPlayerSettings', JSON.stringify(settings));
    } catch (error) {
        console.error("Failed to save settings to localStorage", error);
    }
  }, [settings]);

   const showFeedback = React.useCallback((feedbackData: Omit<FeedbackType, 'id'>, duration = 1200) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback({ ...feedbackData, id: Date.now() });
    feedbackTimeoutRef.current = setTimeout(() => {
      setFeedback(null);
    }, duration);
  }, []);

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
    const video = videoRef.current;
    if (video) {
      const updateProgress = () => {
        if (isSeekingWithSwipe.current) return;
        const currentTime = video.currentTime;
        setProgress(currentTime);

        if (clip && isBoundToClip && currentTime >= clip.endTime) {
          switch(settings.onClipEnd) {
            case 'replay':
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
          } else if (settings.resumePlayback && media.metadata.lastPlayed && media.metadata.lastPlayed < video.duration - 5) {
              setShowResumePrompt(true);
              if (resumePromptTimeoutRef.current) clearTimeout(resumePromptTimeoutRef.current);
              resumePromptTimeoutRef.current = setTimeout(() => setShowResumePrompt(false), 5000);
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
      
      const playPromise = settings.autoplay ? video.play() : Promise.resolve();
      if(playPromise !== undefined) {
        playPromise.catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(false);
      }
      
      video.loop = settings.loop && !(clip && isBoundToClip && settings.onClipEnd === 'loop');
      video.playbackRate = settings.defaultPlaybackRate;
      video.muted = settings.startMuted;
      setIsMuted(settings.startMuted);

      if (settings.rememberVolume) {
        const savedVolume = localStorage.getItem('videoPlayerVolume');
        if (savedVolume) {
          const parsedVolume = parseFloat(savedVolume)
          if (!isNaN(parsedVolume)) {
            setVolume(parsedVolume);
          }
        }
      } else {
        setVolume(settings.defaultVolume);
      }

      hideControls();

      return () => {
        video.removeEventListener("timeupdate", updateProgress);
        video.removeEventListener("loadedmetadata", setVideoDuration);
        video.removeEventListener("durationchange", setVideoDuration);
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
        if (resumePromptTimeoutRef.current) clearTimeout(resumePromptTimeoutRef.current);
      };
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media.url, clip, settings.autoplay, settings.loop, settings.defaultPlaybackRate, settings.startMuted, settings.onClipEnd, settings.rememberVolume, settings.defaultVolume, isBoundToClip]);

  
  React.useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);
  
  React.useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      const effectiveVolume = isMuted ? 0 : volume;
      if (video.volume !== effectiveVolume) video.volume = effectiveVolume;
      if (settings.rememberVolume) {
          localStorage.setItem('videoPlayerVolume', String(volume));
      }
  }, [volume, isMuted, settings.rememberVolume])

  const togglePlay = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(console.error);
      showFeedback({ icon: 'play', position: 'center' });
    } else {
      video.pause();
      showFeedback({ icon: 'pause', position: 'center' });
    }
  }, [showFeedback]);

  const seek = React.useCallback((time: number) => {
    if(videoRef.current) {
      let clampedTime = Math.max(0, Math.min(duration, time));
      if (clip && isBoundToClip) {
        clampedTime = Math.max(clip.startTime, Math.min(clip.endTime, clampedTime));
      }
      videoRef.current.currentTime = clampedTime;
      setProgress(clampedTime);
    }
  }, [duration, clip, isBoundToClip]);

  const seekRelative = React.useCallback((offset: number) => {
    if(videoRef.current) {
      const newTime = videoRef.current.currentTime + offset;
      seek(newTime);
      showFeedback({ icon: 'seek', value: newTime, duration, position: 'center' });
    }
  }, [seek, showFeedback, duration]);

   const togglePip = React.useCallback(async () => {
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
  }, [toast]);
  
  const toggleFullscreen = React.useCallback(() => {
    const playerElement = playerRef.current;
    if (!playerElement) return;

    if (!document.fullscreenElement) {
      playerElement.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  }, []);
  
  const navigate = (direction: 'next' | 'prev') => {
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % mediaFiles.length
      : (currentIndex - 1 + mediaFiles.length) % mediaFiles.length;
    onIndexChange(newIndex);
  }

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || isSettingsOpen || isHelpOpen) return;
      switch(e.key.toLowerCase()){
        case ' ': e.preventDefault(); togglePlay(); break;
        case 'm': e.preventDefault(); setIsMuted(m => !m); break;
        case 'f': e.preventDefault(); toggleFullscreen(); break;
        case 'arrowleft': e.preventDefault(); seekRelative(-settings.seekSeconds); break;
        case 'arrowright': e.preventDefault(); seekRelative(settings.seekSeconds); break;
        case 'arrowup': e.preventDefault(); navigate('prev'); break;
        case 'arrowdown': e.preventDefault(); navigate('next'); break;
        case 'p': if(settings.showPipButton) { e.preventDefault(); togglePip(); } break;
        case '?': if(settings.showHelpButton) { e.preventDefault(); setIsHelpOpen(o => !o); } break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, seekRelative, togglePip, settings.seekSeconds, settings.showPipButton, settings.showHelpButton, toggleFullscreen, isSettingsOpen, isHelpOpen, navigate]);

  
  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleProgressChange = (value: number[]) => {
    if (isMarkingClip) {
        setClipRange(value);
    } else {
        seek(value[0]);
    }
  };
  
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (settings.enableSwipeSeek && e.button === 0) {
        isSeekingWithSwipe.current = true;
        swipeSeekStartTime.current = e.clientX;
        hasDragged.current = false; 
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
    }
  };

  const handleZoneClick = (zone: 'left' | 'center' | 'right') => {
      if (hasDragged.current) return;

      if (clickTimeout.current) {
          clearTimeout(clickTimeout.current);
          clickTimeout.current = null;
          // This is a double click
          if (zone === 'left') {
              seekRelative(-settings.seekSeconds);
              showFeedback({ icon: 'seekBackward', position: 'center' });
          } else if (zone === 'right') {
              seekRelative(settings.seekSeconds);
              showFeedback({ icon: 'seekForward', position: 'center' });
          } else if (zone === 'center' && settings.enableDoubleClickFullscreen) {
              toggleFullscreen();
          }
      } else {
          // This is a single click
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
    showFeedback({ icon: 'volume', value: newVolume * 100, position: 'top-left' });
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
  
  const clipStartPercent = clip ? (clip.startTime / duration) * 100 : 0;
  const clipEndPercent = clip ? (clip.endTime / duration) * 100 : 0;

  const controlBarSizeClasses = {
    small: "p-1 gap-0.5",
    medium: "p-2 gap-2",
    large: "p-3 gap-3",
  };

  const controlButtonSizeClasses = {
    small: "h-7 w-7",
    medium: "h-9 w-9",
    large: "h-10 w-10",
  }

  const handleResume = () => {
    if(media.metadata.lastPlayed) {
        seek(media.metadata.lastPlayed);
    }
    setShowResumePrompt(false);
  }

  const handleStartOver = () => {
    seek(0);
    setShowResumePrompt(false);
  }

  const sliderMin = clip && isBoundToClip ? clip.startTime : 0;
  const sliderMax = clip && isBoundToClip ? clip.endTime : duration;

  if (!media) return null;

  return (
    <>
      <motion.div
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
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
      >
          <motion.div
              ref={playerRef}
              variants={playerVariants}
              className={cn("relative w-full h-full flex items-center justify-center", isSeekingWithSwipe.current && "cursor-ew-resize")}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={handleMouseDown}
          >
              <AnimatePresence mode="wait">
                <motion.video
                  key={media.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  ref={videoRef}
                  src={media.url}
                  className="max-w-[100vw] max-h-[100vh] object-contain w-full h-full"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </AnimatePresence>
              
               <div className="absolute inset-0 grid grid-cols-3">
                    <div className="w-full h-full" onClick={() => handleZoneClick('left')} />
                    <div className="w-full h-full" onClick={() => handleZoneClick('center')} />
                    <div className="w-full h-full" onClick={() => handleZoneClick('right')} />
               </div>

              <AnimatePresence>
                {feedback && (
                   <motion.div
                      key={feedback.id}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className={cn("absolute flex items-center justify-center pointer-events-none", {
                          "top-8 left-8": feedback.position === 'top-left'
                      })}
                    >
                      <div className="bg-black/50 backdrop-blur-md rounded-lg p-4 text-white flex flex-col items-center gap-2 min-w-[120px]">
                         {feedback.icon === 'play' && <Play className="w-10 h-10" />}
                         {feedback.icon === 'pause' && <Pause className="w-10 h-10" />}
                         {feedback.icon === 'seekForward' && <SkipForward className="w-10 h-10" />}
                         {feedback.icon === 'seekBackward' && <SkipBack className="w-10 h-10" />}
                         {feedback.icon === 'volume' && (
                           <>
                             <div className="text-xl font-bold">{Math.round(feedback.value)}%</div>
                             <Progress value={feedback.value} className="w-24 h-1.5 bg-white/20" />
                           </>
                         )}
                         {feedback.icon === 'seek' && (
                           <div className="text-lg font-mono font-semibold">{formatTime(feedback.value)} / {formatTime(feedback.duration)}</div>
                         )}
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
                className="absolute inset-0 pointer-events-none"
              >
                {settings.showTitle && (
                  <div className="absolute top-4 left-4 text-white bg-black/50 backdrop-blur-md p-2 px-3 rounded-lg">
                    <h3 className="font-bold">{clip ? clip.title : media.title}</h3>
                    {clip && <p className="text-sm opacity-80">Playing clip from: {media.title}</p>}
                  </div>
                )}

                <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-white bg-black/50 backdrop-blur-md hover:bg-black/70 rounded-full">
                      <X />
                    </Button>
                </div>
                
                <div className="absolute inset-y-0 left-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center" onClick={(e) => { e.stopPropagation(); navigate('prev'); }}>
                    <Button variant="ghost" size="icon" className="ml-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronLeft className="w-8 h-8"/>
                    </Button>
                </div>
                 <div className="absolute inset-y-0 right-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center justify-end" onClick={(e) => { e.stopPropagation(); navigate('next'); }}>
                     <Button variant="ghost" size="icon" className="mr-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-8 h-8"/>
                    </Button>
                </div>

                <div className="absolute bottom-0 left-4 right-4 z-10 pointer-events-auto">
                  <AnimatePresence>
                      {showResumePrompt && (
                          <motion.div
                              initial={{ y: 20, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: 20, opacity: 0 }}
                              className="absolute bottom-full right-0 mb-4 bg-black/60 backdrop-blur-md p-3 rounded-lg text-white text-sm shadow-2xl flex items-center gap-4"
                          >
                              <div className="flex items-center gap-2">
                                  <Clock className="w-5 h-5 text-primary"/>
                                  <div>
                                      <p className="font-semibold">Resume from {formatTime(media.metadata.lastPlayed || 0)}?</p>
                                      <p className="text-xs text-neutral-300">You left off here last time.</p>
                                  </div>
                              </div>
                               <div className="flex gap-2">
                                  <Button size="sm" variant="ghost" onClick={handleStartOver}>Start Over</Button>
                                  <Button size="sm" onClick={handleResume}>Resume</Button>
                               </div>
                               <Button size="icon" variant="ghost" className="h-7 w-7 absolute -top-2 -right-2" onClick={() => setShowResumePrompt(false)}><X className="w-4 h-4"/></Button>
                          </motion.div>
                      )}
                  </AnimatePresence>

                  <div className={cn("bg-black/50 backdrop-blur-md rounded-lg flex flex-col shadow-lg", controlBarSizeClasses[settings.controlBarSize])}>
                    <div className="relative h-1.5 w-full group">
                      <Slider
                        value={isMarkingClip ? clipRange : [progress]}
                        min={sliderMin}
                        max={sliderMax || 1}
                        step={0.1}
                        onValueChange={handleProgressChange}
                        className="h-full cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      />
                      {clip && !isMarkingClip && (
                         <div 
                           className={cn(
                            "absolute top-0 h-full bg-primary/40 pointer-events-none",
                            !isBoundToClip && "opacity-50"
                           )}
                           style={{ left: `${clipStartPercent}%`, width: `${clipEndPercent - clipStartPercent}%` }}
                         >
                           <div className="absolute -left-1 -top-0.5 w-2 h-2.5 rounded-sm bg-primary" />
                           <div className="absolute -right-1 -top-0.5 w-2 h-2.5 rounded-sm bg-primary" />
                         </div>
                      )}
                    </div>
                    <div className="flex justify-between items-center text-white">
                      <div className="flex items-center gap-1 sm:gap-2" onClick={e => e.stopPropagation()}>
                        {settings.showSkipButtons && <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); seekRelative(-settings.seekSeconds); }} className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])}><SkipBack/></Button>}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                          className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])}
                        >
                          {isPlaying ? <Pause className="fill-white" /> : <Play className="fill-white" />}
                        </Button>
                         {settings.showSkipButtons && <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); seekRelative(settings.seekSeconds); }} className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])}><SkipForward/></Button>}
                        <Popover>
                          <PopoverTrigger asChild>
                             <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={e => e.stopPropagation()}>
                                {isMuted || volume === 0 ? <VolumeX/> : volume < 0.5 ? <Volume1/> : <Volume2/>}
                             </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-2 bg-black/50 border-neutral-700 -translate-y-2 backdrop-blur-md" onClick={e => e.stopPropagation()}>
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
                      <div className="flex items-center gap-0.5 sm:gap-1" onClick={e => e.stopPropagation()}>
                        {clip && (
                          <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={(e) => {e.stopPropagation(); setIsBoundToClip(v => !v)}}>
                            {isBoundToClip ? <Link /> : <Unlink/>}
                          </Button>
                        )}
                        {!clip && settings.showClipButton && <MarkClipPopover 
                          media={media} 
                          currentTime={progress}
                          onMarkClip={onMarkClip} 
                          toast={toast}
                          isMarkingClip={isMarkingClip}
                          setIsMarkingClip={setIsMarkingClip}
                          clipRange={clipRange}
                          setClipRange={setClipRange}
                          duration={duration}
                          size={settings.controlBarSize}
                        />}
                        
                        {settings.showPipButton && <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={(e) => {e.stopPropagation(); togglePip()}}><PictureInPicture /></Button>}

                        {settings.showSettingsButton && <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={(e) => { e.stopPropagation(); setIsSettingsOpen(true); }}><Settings /></Button>}

                        {settings.showHelpButton && <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={(e) => {e.stopPropagation(); setIsHelpOpen(true)}}><HelpCircle /></Button>}
                        <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[settings.controlBarSize])} onClick={(e) => {e.stopPropagation(); toggleFullscreen()}}>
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
      <PlayerSettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={settings} setSettings={setSettings} />
    </>
  );
};

const MemoizedVideoPlayer = React.memo(VideoPlayerComponent);
export { MemoizedVideoPlayer as VideoPlayer };


const formatTimeForInput = (timeInSeconds: number): string => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const parseTimeFromInput = (timeString: string): number => {
    const parts = timeString.split(':');
    if (parts.length !== 2) return 0;
    const minutes = parseInt(parts[0], 10);
    const seconds = parseInt(parts[1], 10);
    if (isNaN(minutes) || isNaN(seconds)) return 0;
    return (minutes * 60) + seconds;
};


const MarkClipPopoverComponent = ({ 
    media, 
    currentTime, 
    onMarkClip, 
    toast,
    isMarkingClip,
    setIsMarkingClip,
    clipRange,
    setClipRange,
    duration,
    size
}: {
    media: MediaFile, 
    currentTime: number, 
    onMarkClip: (clip: Omit<FavPart, 'id'>) => void, 
    toast: any,
    isMarkingClip: boolean,
    setIsMarkingClip: React.Dispatch<React.SetStateAction<boolean>>,
    clipRange: number[],
    setClipRange: React.Dispatch<React.SetStateAction<number[]>>,
    duration: number,
    size: 'small' | 'medium' | 'large'
}) => {
    const [title, setTitle] = React.useState(media.title);
    const [tags, setTags] = React.useState("");

    const controlButtonSizeClasses = {
      small: "h-7 w-7",
      medium: "h-9 w-9",
      large: "h-10 w-10",
    }

    React.useEffect(() => {
        if (isMarkingClip) {
            setTitle(media.title);
            if (clipRange[0] === 0 && clipRange[1] === 10) { // Initial state
                setClipRange([currentTime, Math.min(currentTime + 10, duration)]);
            }
        } else {
            setTags("");
        }
    }, [isMarkingClip, currentTime, media.title, duration, setClipRange, clipRange]);

    const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newStartTime = parseTimeFromInput(e.target.value);
        setClipRange([newStartTime, Math.max(newStartTime, clipRange[1])]);
    };

    const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEndTime = parseTimeFromInput(e.target.value);
        setClipRange([Math.min(newEndTime, clipRange[0]), newEndTime]);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onMarkClip({
            mediaId: media.id,
            title,
            startTime: clipRange[0],
            endTime: clipRange[1],
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        });
        toast({ title: "Clip marked!", description: "The clip has been saved to your 'Favorite Clips'." });
        setIsMarkingClip(false);
    };

    return (
        <Popover open={isMarkingClip} onOpenChange={setIsMarkingClip}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className={cn("text-white hover:bg-white/20 hover:text-white rounded-full", controlButtonSizeClasses[size])} onClick={(e) => e.stopPropagation()}><Scissors /></Button>
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-80 bg-black/50 border-neutral-700 text-white backdrop-blur-md" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="space-y-2">
                        <h4 className="font-medium leading-none">Mark New Clip</h4>
                        <p className="text-sm text-muted-foreground">Drag the handles on the timeline or enter times below.</p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Cool part" className="bg-transparent" required/>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                         <div className="grid gap-2">
                            <Label htmlFor="startTime">Start</Label>
                            <Input id="startTime" value={formatTimeForInput(clipRange[0])} onChange={handleStartTimeChange} className="bg-transparent font-mono" required/>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="endTime">End</Label>
                            <Input id="endTime" value={formatTimeForInput(clipRange[1])} onChange={handleEndTimeChange} className="bg-transparent font-mono" required/>
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., fun, tutorial" className="bg-transparent"/>
                    </div>
                    <Button type="submit">Save Clip</Button>
                </form>
            </PopoverContent>
        </Popover>
    )
}

const MarkClipPopover = React.memo(MarkClipPopoverComponent);
