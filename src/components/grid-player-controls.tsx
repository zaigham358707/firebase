
"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Grid, X, RotateCcw, Play, Pause, Volume2, Volume1, VolumeX, Maximize, Minimize, Camera, Save, FolderOpen, HelpCircle, ChevronLeft, ChevronRight, Timer } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./ui/tooltip";
import type { GridType } from "./grid-player";
import { gridLayouts } from "./grid-player";
import { Badge } from "./ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface GridPlayerControlsProps {
    gridType: GridType;
    setGridType: (type: GridType) => void;
    handleSyncAll: () => void;
    handleClearAll: () => void;
    masterProgress: number;
    maxDuration: number;
    handleMasterSeek: (value: number[], seekEnd?: boolean) => void;
    isMasterPlaying: boolean;
    handleMasterPlayPause: (play: boolean) => void;
    isGlobalMuted: boolean;
    setIsGlobalMuted: (muted: boolean) => void;
    masterVolume: number;
    setMasterVolume: (volume: number) => void;
    toggleFullscreen: () => void;
    isFullscreen: boolean;
    snapshotCount: number;
    onOpenGallery: () => void;
    onSaveState: () => void;
    onLoadState: () => void;
    onShowHelp: () => void;
    onFrameStep: (direction: number) => void;
}

const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return "00:00";
    const date = new Date(0);
    date.setSeconds(timeInSeconds);
    const timeString = date.toISOString().substr(11, 8);
    return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
};

export function GridPlayerControls({
    gridType,
    setGridType,
    handleSyncAll,
    handleClearAll,
    masterProgress,
    maxDuration,
    handleMasterSeek,
    isMasterPlaying,
    handleMasterPlayPause,
    isGlobalMuted,
    setIsGlobalMuted,
    masterVolume,
    setMasterVolume,
    toggleFullscreen,
    isFullscreen,
    snapshotCount,
    onOpenGallery,
    onSaveState,
    onLoadState,
    onShowHelp,
    onFrameStep
}: GridPlayerControlsProps) {
  const [isSeeking, setIsSeeking] = React.useState(false);

  return (
    <TooltipProvider>
      <div className="flex-shrink-0 flex flex-col gap-2 p-3 bg-neutral-900 border-t border-neutral-700/50">
          {/* Top Row: Timeline */}
          <div className="flex items-center gap-3">
              <TimecodePopover currentTime={masterProgress} onSeek={handleMasterSeek}>
                <span className="text-xs font-mono text-neutral-400 w-16 text-center tabular-nums cursor-pointer hover:bg-neutral-700 rounded-sm py-0.5">{formatTime(masterProgress)}</span>
              </TimecodePopover>
              <Slider
                  value={[masterProgress]}
                  max={maxDuration || 1}
                  step={0.1}
                  onValueChange={(val) => handleMasterSeek(val, false)}
                  onValueCommit={(val) => handleMasterSeek(val, true)}
                  className="w-full"
              />
              <span className="text-xs font-mono text-neutral-400 w-16 text-center tabular-nums">{formatTime(maxDuration)}</span>
          </div>
          
          {/* Bottom Row: Controls */}
          <div className="flex items-center justify-between">
              {/* Left Group */}
              <div className="flex items-center gap-2 w-64">
                  <Tooltip><TooltipTrigger asChild><Button onClick={onSaveState} variant="ghost" size="icon"><Save className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Save Grid State</p></TooltipContent></Tooltip>
                  <Tooltip><TooltipTrigger asChild><Button onClick={onLoadState} variant="ghost" size="icon"><FolderOpen className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Load Grid State</p></TooltipContent></Tooltip>
                  <Tooltip><TooltipTrigger asChild><Button onClick={onShowHelp} variant="ghost" size="icon"><HelpCircle className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Keyboard Shortcuts (?)</p></TooltipContent></Tooltip>
              </div>

              {/* Center Group */}
              <div className="flex items-center gap-1">
                  <Tooltip><TooltipTrigger asChild><Button onClick={handleSyncAll} variant="ghost" size="icon"><RotateCcw className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Sync all to 0:00 (R)</p></TooltipContent></Tooltip>
                  <Tooltip><TooltipTrigger asChild><Button onClick={() => onFrameStep(-1)} variant="ghost" size="icon"><ChevronLeft className="h-5 w-5"/></Button></TooltipTrigger><TooltipContent><p>Previous Frame (,)</p></TooltipContent></Tooltip>
                  
                  <Button onClick={() => handleMasterPlayPause(!isMasterPlaying)} variant="default" size="icon" className="h-10 w-10 rounded-full">
                      {isMasterPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                  </Button>

                  <Tooltip><TooltipTrigger asChild><Button onClick={() => onFrameStep(1)} variant="ghost" size="icon"><ChevronRight className="h-5 w-5"/></Button></TooltipTrigger><TooltipContent><p>Next Frame (.)</p></TooltipContent></Tooltip>
                  <Tooltip><TooltipTrigger asChild><Button onClick={handleClearAll} variant="ghost" size="icon"><X className="h-5 w-5" /></Button></TooltipTrigger><TooltipContent><p>Clear All Slots</p></TooltipContent></Tooltip>
              </div>

              {/* Right Group */}
              <div className="flex items-center gap-2 w-64 justify-end">
                  <Tooltip><TooltipTrigger asChild>
                    <Button onClick={onOpenGallery} variant="ghost" size="icon" className="relative">
                        <Camera className="h-5 w-5"/>
                        {snapshotCount > 0 && <Badge variant="destructive" className="absolute -top-1 -right-2 h-5 w-5 text-xs justify-center p-0">{snapshotCount}</Badge>}
                    </Button>
                  </TooltipTrigger><TooltipContent><p>View Snapshots (G)</p></TooltipContent></Tooltip>
                  
                  <Button onClick={() => setIsGlobalMuted(!isGlobalMuted)} variant="ghost" size="icon">
                      {isGlobalMuted ? <VolumeX /> : masterVolume === 0 ? <VolumeX /> : masterVolume < 0.5 ? <Volume1 /> : <Volume2 />}
                  </Button>
                  <Slider
                      value={[isGlobalMuted ? 0 : masterVolume]}
                      max={1}
                      step={0.05}
                      onValueChange={(v) => {
                          setMasterVolume(v[0]);
                          if(v[0] > 0) setIsGlobalMuted(false);
                      }}
                      className="w-24"
                  />
                   <Tooltip><TooltipTrigger asChild>
                      <Button onClick={toggleFullscreen} variant="ghost" size="icon">
                          {isFullscreen ? <Minimize className="h-5 w-5"/> : <Maximize className="h-5 w-5"/>}
                      </Button>
                  </TooltipTrigger><TooltipContent><p>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'} (F)</p></TooltipContent></Tooltip>
              </div>
          </div>
      </div>
    </TooltipProvider>
  );
}


const TimecodePopover = ({ currentTime, onSeek, children }: { currentTime: number, onSeek: (val: number[]) => void, children: React.ReactNode }) => {
  const [inputValue, setInputValue] = React.useState("0");

  React.useEffect(() => {
    setInputValue(currentTime.toFixed(2));
  }, [currentTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const time = parseFloat(inputValue);
    if (!isNaN(time)) {
      onSeek([time]);
    }
    (document.activeElement as HTMLElement)?.blur();
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-48 p-2">
        <form onSubmit={handleSubmit} className="grid gap-2">
          <Label htmlFor="timecode-jump" className="text-xs">Jump to (seconds)</Label>
          <Input 
            id="timecode-jump"
            value={inputValue} 
            onChange={e => setInputValue(e.target.value)}
            className="h-8"
          />
          <Button type="submit" size="sm">Jump</Button>
        </form>
      </PopoverContent>
    </Popover>
  );
};
