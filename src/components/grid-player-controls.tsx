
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
import { Grid, X, RotateCcw, Play, Pause, Volume2, Volume1, VolumeX, Maximize, Minimize, Camera } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import type { GridType } from "./grid-player";
import { gridLayouts } from "./grid-player";
import { Badge } from "./ui/badge";

interface GridPlayerControlsProps {
    gridType: GridType;
    setGridType: (type: GridType) => void;
    handleSyncAll: () => void;
    handleClearAll: () => void;
    masterProgress: number;
    maxDuration: number;
    handleMasterSeek: (value: number[]) => void;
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
    onOpenGallery
}: GridPlayerControlsProps) {
  return (
    <div className="flex-shrink-0 flex flex-col gap-2 p-3 mt-auto bg-card border-t">
        <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground w-14 text-center">{formatTime(masterProgress)}</span>
            <Slider
                value={[masterProgress]}
                max={maxDuration || 1}
                step={0.1}
                onValueChange={handleMasterSeek}
                className="flex-grow"
            />
            <span className="text-xs font-mono text-muted-foreground w-14 text-center">{formatTime(maxDuration)}</span>
        </div>
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 w-48">
                <Grid className="w-4 h-4 text-muted-foreground ml-2"/>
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
            </div>
            <div className="flex items-center gap-2">
                <Tooltip><TooltipTrigger asChild><Button onClick={handleSyncAll} variant="ghost" size="icon"><RotateCcw className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Sync all to 0:00 (R)</p></TooltipContent></Tooltip>
                <Tooltip><TooltipTrigger asChild><Button onClick={handleClearAll} variant="ghost" size="icon"><X className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Clear All Slots</p></TooltipContent></Tooltip>
                
                <div className="w-px h-6 bg-border mx-2" />

                <Button onClick={() => handleMasterPlayPause(!isMasterPlaying)} variant="ghost" size="icon" className="h-10 w-10">
                    {isMasterPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>
            </div>
            <div className="flex items-center gap-2 w-48 justify-end">
                <Tooltip><TooltipTrigger asChild>
                  <Button onClick={onOpenGallery} variant="ghost" size="icon" className="relative">
                      <Camera className="h-5 w-5"/>
                      {snapshotCount > 0 && <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 justify-center p-0">{snapshotCount}</Badge>}
                  </Button>
                </TooltipTrigger><TooltipContent><p>View Snapshots</p></TooltipContent></Tooltip>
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
  );
}
