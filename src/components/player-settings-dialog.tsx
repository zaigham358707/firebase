
"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { MousePointerClick, PlayCircle, Settings, Video } from "lucide-react";
import type { VideoPlayerSettings } from "@/types";
import { Slider } from "./ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ScrollArea } from "./ui/scroll-area";

interface PlayerSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VideoPlayerSettings;
  setSettings: (settings: VideoPlayerSettings) => void;
}

export function SettingsDialog({
  isOpen,
  onClose,
  settings,
  setSettings,
}: PlayerSettingsDialogProps) {
  const handleSettingChange = <K extends keyof VideoPlayerSettings>(key: K, value: VideoPlayerSettings[K]) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-black/80 border-neutral-700 text-white backdrop-blur-md">
        <DialogHeader>
          <DialogTitle>Player Settings</DialogTitle>
          <DialogDescription className="text-neutral-400">
            Customize your video viewing experience.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4 -mr-4">
        <Accordion type="multiple" defaultValue={['playback', 'interface', 'gestures']} className="w-full">
          <AccordionItem value="playback">
            <AccordionTrigger className="text-sm"><div className="flex items-center gap-2"><PlayCircle className="h-4 w-4"/>Playback</div></AccordionTrigger>
            <AccordionContent className="pb-3 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="font-normal">Autoplay</Label>
                <Switch checked={settings.autoplay} onCheckedChange={(val) => handleSettingChange('autoplay', val)} />
              </div>
              <div className="flex items-center justify-between">
                <Label className="font-normal">Loop Video</Label>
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
            <AccordionTrigger className="text-sm"><div className="flex items-center gap-2"><Settings className="h-4 w-4"/>Interface</div></AccordionTrigger>
            <AccordionContent className="pb-3 grid grid-cols-2 gap-4">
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
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="gestures">
            <AccordionTrigger className="text-sm"><div className="flex items-center gap-2"><MousePointerClick className="h-4 w-4"/>Gestures</div></AccordionTrigger>
            <AccordionContent className="pb-3 space-y-4">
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
          
          <AccordionItem value="quality" className="border-b-0">
             <AccordionTrigger className="text-sm"><div className="flex items-center gap-2"><Video className="h-4 w-4"/>Quality</div></AccordionTrigger>
             <AccordionContent className="pb-3 space-y-4">
                <p className="text-xs text-muted-foreground">Resolution switching is not available for local files.</p>
                <Select defaultValue="auto" disabled>
                    <SelectTrigger className="bg-neutral-800 border-neutral-600"><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="auto">Auto</SelectItem>
                        <SelectItem value="1080">1080p</SelectItem>
                        <SelectItem value="720">720p</SelectItem>
                        <SelectItem value="480">480p</SelectItem>
                    </SelectContent>
                </Select>
             </AccordionContent>
          </AccordionItem>
        </Accordion>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

