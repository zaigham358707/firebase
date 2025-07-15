
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Repeat, RotateCw, FlipHorizontal, Clock, Camera } from "lucide-react";
import type { VideoCellState } from "@/types";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Separator } from "./ui/separator";
import { cn } from "@/lib/utils";

interface VideoCellPopoverProps {
  index: number;
  cellState: VideoCellState;
  updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
  soloAudioSlot: number | null;
  setSoloAudioSlot: (index: number | null) => void;
  onSnapshot: () => void;
}

export function VideoCellPopover({
  index,
  cellState,
  updateGridState,
  soloAudioSlot,
  setSoloAudioSlot,
  onSnapshot,
}: VideoCellPopoverProps) {
  const { isLooping, aspectRatio, transform, playbackRate } = cellState;
  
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
          <div className="grid gap-3">
            <div className="flex items-center justify-between">
              <Label htmlFor={`solo-audio-${index}`} className="text-sm flex items-center gap-2"><Switch id={`solo-audio-${index}`} checked={soloAudioSlot === index} onCheckedChange={() => setSoloAudioSlot(soloAudioSlot === index ? null : index)} /> Solo Audio</Label>
              <Label htmlFor={`loop-${index}`} className="text-sm flex items-center gap-2"><Switch id={`loop-${index}`} checked={isLooping} onCheckedChange={() => updateGridState(index, { isLooping: !isLooping })} /> Loop</Label>
            </div>
            
            <Separator />

             <div className="space-y-2">
              <Label className="text-sm">Playback Speed</Label>
              <RadioGroup
                value={String(playbackRate)}
                onValueChange={(value: string) => updateGridState(index, { playbackRate: parseFloat(value) })}
                className="flex gap-1"
              >
                  {[0.5, 1, 1.5, 2].map(rate => (
                    <Label
                        key={rate}
                        htmlFor={`rate-${index}-${rate}`}
                        className={cn(
                            "flex-1 text-center border rounded-md p-1.5 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs h-8 flex items-center justify-center",
                            "hover:bg-muted/50 transition-colors"
                         )}
                    >
                         <RadioGroupItem value={String(rate)} id={`rate-${index}-${rate}`} className="sr-only" />
                        {rate}x
                    </Label>
                 ))}
              </RadioGroup>
            </div>

            <Separator />
            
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
                <Label htmlFor={`ar-contain-${index}`} className="flex-1 text-center border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="contain" id={`ar-contain-${index}`} />
                    Contain
                </Label>
                <Label htmlFor={`ar-cover-${index}`} className="flex-1 text-center border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="cover" id={`ar-cover-${index}`} />
                    Cover
                </Label>
                 <Label htmlFor={`ar-fill-${index}`} className="flex-1 text-center border rounded-md p-2 cursor-pointer has-[input:checked]:bg-accent has-[input:checked]:text-accent-foreground text-xs flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="fill" id={`ar-fill-${index}`} />
                    Fill
                </Label>
              </RadioGroup>
            </div>
            <Separator />
            <Button variant="outline" onClick={onSnapshot}>
              <Camera className="w-4 h-4 mr-2" />
              Take Snapshot
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
