
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Repeat, RotateCw, FlipHorizontal, Camera, Volume2, SlidersHorizontal, RefreshCw, Play, MonitorPlay, Waves } from "lucide-react";
import type { VideoCellState } from "@/types";
import { Slider } from "./ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "./ui/tooltip";
import { cn } from "@/lib/utils";


interface VideoCellPopoverProps {
  index: number;
  cellState: VideoCellState;
  updateGridState: (index: number, updates: Partial<VideoCellState>) => void;
  onSnapshot: () => void;
  inFullscreen?: boolean;
}

export function VideoCellPopover({
  index,
  cellState,
  updateGridState,
  onSnapshot,
  inFullscreen = false,
}: VideoCellPopoverProps) {
  const { isLooping, isMuted, aspectRatio, transform, playbackRate, volume } = cellState;
  
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState({ x: 0, y: 0 });
  const isDragging = React.useRef(false);
  const offset = React.useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!inFullscreen) return;
    isDragging.current = true;
    if (popoverRef.current) {
        const rect = popoverRef.current.getBoundingClientRect();
        offset.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    e.stopPropagation();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    setPosition({
        x: e.clientX - offset.current.x,
        y: e.clientY - offset.current.y
    });
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  React.useEffect(() => {
    return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);


  const resetTransforms = () => {
     updateGridState(index, { 
      transform: {
        ...transform,
        scale: 1,
        rotate: 0,
        flipX: false,
        skew: 0,
        translateX: 0,
        translateY: 0,
      }
     });
  }
  
  const popoverButton = (
    <Button variant="ghost" size="icon" className={cn("h-7 w-7", inFullscreen && "text-white hover:bg-white/20 hover:text-white rounded-full")} onClick={e => e.stopPropagation()}>
      <Settings className="h-4 w-4" />
    </Button>
  );
  
  const popoverStyle = inFullscreen ? {
      position: 'fixed',
      left: `${position.x}px`,
      top: `${position.y}px`,
  } : {};

  return (
    <Popover>
      <TooltipProvider>
      {inFullscreen ? (
          <PopoverTrigger asChild>{popoverButton}</PopoverTrigger>
      ) : (
          <Tooltip><TooltipTrigger asChild>{popoverButton}</TooltipTrigger><TooltipContent side="top"><p>Video Settings</p></TooltipContent></Tooltip>
      )}
      <PopoverContent 
        ref={popoverRef}
        style={popoverStyle}
        className="w-80 p-0" 
        onClick={e => e.stopPropagation()} 
        onMouseDown={e => { if(inFullscreen) e.stopPropagation() } }
        side={inFullscreen ? "top" : "left"}
        align="end"
        sideOffset={inFullscreen ? 8 : 4}
        onInteractOutside={(e) => {
            if (isDragging.current) {
                e.preventDefault();
            }
        }}
      >
        <div onMouseDown={handleMouseDown} className={cn("p-3", inFullscreen && "cursor-grab active:cursor-grabbing")}>
          <h4 className="font-medium leading-none">Video Settings</h4>
          <p className="text-xs text-muted-foreground">Adjust properties for this video.</p>
        </div>
        <Accordion type="multiple" defaultValue={['playback', 'audio', 'transform']} className="w-full">
          <AccordionItem value="playback">
            <AccordionTrigger className="px-3 text-sm">
                <div className="flex items-center gap-2"><MonitorPlay className="h-4 w-4" /> Playback</div>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3 space-y-4">
               <div className="flex items-center justify-between">
                  <Label htmlFor={`loop-${index}`} className="text-sm flex items-center gap-2 font-normal"><Repeat className="w-3.5 h-3.5"/> Loop</Label>
                  <Switch id={`loop-${index}`} checked={isLooping} onCheckedChange={(val) => updateGridState(index, { isLooping: val })} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`speed-${index}`} className="text-sm">Playback Speed</Label>
                    <div className="flex items-center gap-2">
                        <Slider
                            id={`speed-${index}`}
                            value={[playbackRate]}
                            onValueChange={(val) => updateGridState(index, { playbackRate: val[0] })}
                            min={0.25} max={2} step={0.05}
                        />
                        <span className="text-xs font-mono w-12 text-center border rounded-md py-1">{playbackRate.toFixed(2)}x</span>
                    </div>
                </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="audio">
            <AccordionTrigger className="px-3 text-sm">
                <div className="flex items-center gap-2"><Waves className="h-4 w-4" /> Audio</div>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3 space-y-4">
               <div className="flex items-center justify-between">
                  <Label htmlFor={`mute-${index}`} className="text-sm flex items-center gap-2 font-normal"><Volume2 className="w-3.5 h-3.5"/> Mute</Label>
                  <Switch id={`mute-${index}`} checked={isMuted} onCheckedChange={(val) => updateGridState(index, { isMuted: val })} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`volume-${index}`} className="text-sm">Volume</Label>
                    <Slider
                        id={`volume-${index}`}
                        value={[volume]}
                        onValueChange={(val) => updateGridState(index, { volume: val[0] })}
                        max={1} step={0.01}
                    />
                </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="transform">
            <AccordionTrigger className="px-3 text-sm">
                <div className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Transform</div>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3 space-y-4">
                 <div className="flex items-center justify-between">
                    <Label className="text-sm font-normal">Aspect Ratio</Label>
                    <div className="flex items-center border rounded-md p-1">
                      <Button size="icon" variant={aspectRatio === 'contain' ? 'secondary' : 'ghost'} className="h-6 w-6" onClick={() => updateGridState(index, {aspectRatio: 'contain'})}>C</Button>
                      <Button size="icon" variant={aspectRatio === 'cover' ? 'secondary' : 'ghost'} className="h-6 w-6" onClick={() => updateGridState(index, {aspectRatio: 'cover'})}>V</Button>
                      <Button size="icon" variant={aspectRatio === 'fill' ? 'secondary' : 'ghost'} className="h-6 w-6" onClick={() => updateGridState(index, {aspectRatio: 'fill'})}>F</Button>
                    </div>
                  </div>
                 <div className="flex items-center justify-between">
                    <Label className="text-sm font-normal">Rotation & Flip</Label>
                    <div className="flex items-center">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateGridState(index, { transform: { ...transform, rotate: (transform.rotate - 90) % 360 } })}><RotateCw className="h-4 w-4 -scale-x-100"/></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateGridState(index, { transform: { ...transform, rotate: (transform.rotate + 90) % 360 } })}><RotateCw className="h-4 w-4"/></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateGridState(index, { transform: { ...transform, flipX: !transform.flipX } })}><FlipHorizontal className="h-4 w-4"/></Button>
                    </div>
                </div>
                 <TransformSlider label="Scale" value={transform.scale} min={0.1} max={5} step={0.05} onValueChange={(val) => updateGridState(index, {transform: {...transform, scale: val}})} />
                 <TransformSlider label="Skew" value={transform.skew} min={-45} max={45} step={1} onValueChange={(val) => updateGridState(index, {transform: {...transform, skew: val}})} />
                 <TransformSlider label="Translate X" value={transform.translateX} min={-100} max={100} step={1} onValueChange={(val) => updateGridState(index, {transform: {...transform, translateX: val}})} />
                 <TransformSlider label="Translate Y" value={transform.translateY} min={-100} max={100} step={1} onValueChange={(val) => updateGridState(index, {transform: {...transform, translateY: val}})} />

                <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="w-full" onClick={resetTransforms}><RefreshCw className="w-3.5 h-3.5 mr-2" /> Reset Transform</Button>
                    <Button variant="outline" size="sm" className="w-full" onClick={onSnapshot}><Camera className="w-3.5 h-3.5 mr-2" /> Snapshot</Button>
                </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </PopoverContent>
      </TooltipProvider>
    </Popover>
  );
}

const TransformSlider = ({ label, value, min, max, step, onValueChange }: { label: string, value: number, min: number, max: number, step: number, onValueChange: (val: number) => void }) => {
  return (
    <div className="space-y-1">
        <Label className="text-xs font-normal">{label}</Label>
        <Slider value={[value]} min={min} max={max} step={step} onValueChange={(val) => onValueChange(val[0])} />
    </div>
  )
}
