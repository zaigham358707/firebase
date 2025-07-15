
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Volume2, VolumeX, Repeat, RotateCw, FlipHorizontal, AspectRatio } from "lucide-react";
import type { VideoCellState } from "./video-cell";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

interface VideoCellPopoverProps {
  index: number;
  cellState: VideoCellState;
  updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
  soloAudioSlot: number | null;
  setSoloAudioSlot: (index: number | null) => void;
}

export function VideoCellPopover({
  index,
  cellState,
  updateGridState,
  soloAudioSlot,
  setSoloAudioSlot,
}: VideoCellPopoverProps) {
  const { isLooping, aspectRatio, transform } = cellState;
  
  const toggleSoloAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSoloAudioSlot(prev => (prev === index ? null : index));
  };
  
  const toggleLoop = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { isLooping: !isLooping });
  };

  const handleRotate = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { transform: { ...transform, rotate: (transform.rotate + 90) % 360 } });
  }

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateGridState(index, { transform: { ...transform, flipX: !transform.flipX } });
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20 hover:text-white" onClick={e => e.stopPropagation()}>
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" onClick={e => e.stopPropagation()}>
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Video Settings</h4>
            <p className="text-xs text-muted-foreground">Adjust properties for this video.</p>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={`solo-audio-${index}`} className="text-sm">Solo Audio</Label>
              <Switch id={`solo-audio-${index}`} checked={soloAudioSlot === index} onCheckedChange={() => setSoloAudioSlot(soloAudioSlot === index ? null : index)} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor={`loop-${index}`} className="text-sm">Loop Video</Label>
              <Switch id={`loop-${index}`} checked={isLooping} onCheckedChange={() => updateGridState(index, { isLooping: !isLooping })} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Transform</Label>
              <div className="flex items-center">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleRotate}><RotateCw className="h-4 w-4"/></Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleFlip}><FlipHorizontal className="h-4 w-4"/></Button>
              </div>
            </div>
             <div className="space-y-2">
              <Label className="text-sm">Aspect Ratio</Label>
              <RadioGroup
                value={aspectRatio}
                onValueChange={(value: string) => updateGridState(index, { aspectRatio: value as 'contain' | 'cover' | 'fill' })}
                className="flex gap-2"
              >
                <Label htmlFor={`ar-contain-${index}`} className="flex items-center gap-2 border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs">
                    <RadioGroupItem value="contain" id={`ar-contain-${index}`} />
                    Contain
                </Label>
                <Label htmlFor={`ar-cover-${index}`} className="flex items-center gap-2 border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs">
                    <RadioGroupItem value="cover" id={`ar-cover-${index}`} />
                    Cover
                </Label>
                 <Label htmlFor={`ar-fill-${index}`} className="flex items-center gap-2 border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs">
                    <RadioGroupItem value="fill" id={`ar-fill-${index}`} />
                    Fill
                </Label>
              </RadioGroup>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

    