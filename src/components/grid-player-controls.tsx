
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
import { Grid, X, RotateCcw, Play, Pause, Volume2, Volume1, VolumeX, Maximize, Minimize, Camera, Save, FolderOpen, HelpCircle, ChevronLeft, ChevronRight, Timer, Link } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./ui/tooltip";
import type { GridType } from "./grid-player";
import { gridLayouts } from "./grid-player";
import { Badge } from "./ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { StateManagerPopover } from "./state-manager-popover";
import { WhatsNewDialog } from "./whats-new-dialog";
import { Switch } from "./ui/switch";
import { cn } from "@/lib/utils";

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
    onShowHelp: () => void;
    onFrameStep: (direction: number) => void;
    savedStates: any[];
    onSaveState: (name: string) => void;
    onLoadState: (id: string) => void;
    onDeleteState: (id: string) => void;
    isFollowMode: boolean;
    setIsFollowMode: (follow: boolean) => void;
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
    onShowHelp,
    onFrameStep,
    savedStates,
    onSaveState,
    onLoadState,
    onDeleteState,
    isFollowMode,
    setIsFollowMode,
}: GridPlayerControlsProps) {
  const [isSeeking, setIsSeeking] = React.useState(false);

  return (
    <TooltipProvider>
      <div className="flex-shrink-0 flex flex-col gap-2 p-3 bg-neutral-900 border-t border-neutral-700/50">
          
          {/* Main Controls */}
          <div className="flex items-center justify-between">
              {/* Left Group */}
              <div className="flex items-center gap-1 w-1/3">
                  <Tooltip><TooltipTrigger asChild><Button onClick={onShowHelp} variant="ghost" size="icon"><HelpCircle className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Keyboard Shortcuts (?)</p></TooltipContent></Tooltip>
                  <StateManagerPopover savedStates={savedStates} onSave={onSaveState} onLoad={onLoadState} onDelete={onDeleteState} />
                  <div className="flex items-center gap-2 pl-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link className={cn("w-5 h-5", isFollowMode ? "text-primary" : "text-muted-foreground")}/>
                        </TooltipTrigger>
                        <TooltipContent><p>Follow Active Video</p></TooltipContent>
                    </Tooltip>
                    <Switch checked={isFollowMode} onCheckedChange={setIsFollowMode}/>
                  </div>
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
              <div className="flex items-center gap-1 w-1/3 justify-end">
                  <Tooltip><TooltipTrigger asChild>
                    <Button onClick={onOpenGallery} variant="ghost" size="icon" className="relative">
                        <Camera className="h-5 w-5"/>
                        {snapshotCount > 0 && <Badge variant="destructive" className="absolute -top-1 -right-2 h-5 w-5 text-xs justify-center p-0">{snapshotCount}</Badge>}
                    </Button>
                  </TooltipTrigger><TooltipContent><p>View Snapshots (G)</p></TooltipContent></Tooltip>
                  
                  <div className="flex items-center w-32">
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
                  </div>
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
                   <Tooltip><TooltipTrigger asChild>
                      <Button onClick={toggleFullscreen} variant="ghost" size="icon">
                          {isFullscreen ? <Minimize className="h-5 w-5"/> : <Maximize className="h-5 w-5"/>}
                      </Button>
                  </TooltipTrigger><TooltipContent><p>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'} (F)</p></TooltipContent></Tooltip>
                  <WhatsNewDialog />
              </div>
          </div>
      </div>
    </TooltipProvider>
  );
}
