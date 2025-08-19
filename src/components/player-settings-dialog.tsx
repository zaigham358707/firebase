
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
import { MousePointerClick, PlayCircle, Settings, Video, RefreshCcw } from "lucide-react";
import type { VideoPlayerSettings } from "@/types";
import { Slider } from "./ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

interface PlayerSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VideoPlayerSettings;
  setSettings: (settings: VideoPlayerSettings) => void;
}

export function PlayerSettingsDialog({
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
      <DialogContent className="sm:max-w-2xl bg-black/80 border-neutral-700 text-white backdrop-blur-md">
        <DialogHeader>
          <DialogTitle>Player Settings</DialogTitle>
          <DialogDescription className="text-neutral-400">
            Customize your video viewing experience.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="playback">
            <TabsList className="grid w-full grid-cols-4 bg-neutral-800">
                <TabsTrigger value="playback"><PlayCircle className="h-4 w-4 mr-2"/>Playback</TabsTrigger>
                <TabsTrigger value="interface"><Settings className="h-4 w-4 mr-2"/>Interface</TabsTrigger>
                <TabsTrigger value="gestures"><MousePointerClick className="h-4 w-4 mr-2"/>Gestures</TabsTrigger>
                <TabsTrigger value="quality"><Video className="h-4 w-4 mr-2"/>Quality</TabsTrigger>
            </TabsList>
            <ScrollArea className="h-[50vh] pr-4 -mr-4 mt-4">
                <TabsContent value="playback" className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <SettingItem label="Autoplay" description="Start playing the video automatically.">
                    <Switch checked={settings.autoplay} onCheckedChange={(val) => handleSettingChange('autoplay', val)} />
                  </SettingItem>
                   <SettingItem label="Resume Playback" description="Ask to resume from where you left off.">
                    <Switch checked={settings.resumePlayback} onCheckedChange={(val) => handleSettingChange('resumePlayback', val)} />
                  </SettingItem>
                  <SettingItem label="Loop Video" description="Replay the video from the start when it ends.">
                    <Switch checked={settings.loop} onCheckedChange={(val) => handleSettingChange('loop', val)} />
                  </SettingItem>
                  <SettingItem label="Start Muted" description="Begin playback with the audio muted.">
                    <Switch checked={settings.startMuted} onCheckedChange={(val) => handleSettingChange('startMuted', val)} />
                  </SettingItem>
                  <SettingItem label="Remember Volume" description="Save and restore the volume level between sessions.">
                    <Switch checked={settings.rememberVolume} onCheckedChange={(val) => handleSettingChange('rememberVolume', val)} />
                  </SettingItem>
                   <SettingItem label="When a clip ends..." description="Choose what happens after a clip finishes playing.">
                     <Select value={settings.onClipEnd} onValueChange={(value) => handleSettingChange('onClipEnd', value as 'replay' | 'pause' | 'loop')}>
                        <SelectTrigger className="bg-neutral-800 border-neutral-600 w-40"><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="replay">Replay Clip</SelectItem>
                            <SelectItem value="pause">Pause</SelectItem>
                            <SelectItem value="loop">Loop Clip</SelectItem>
                        </SelectContent>
                    </Select>
                  </SettingItem>
                  <SettingItem label="Playback Speed" description="Set the default video playback speed." className="col-span-full">
                    <div className="flex items-center gap-4">
                      <Slider value={[settings.defaultPlaybackRate]} onValueChange={(val) => handleSettingChange('defaultPlaybackRate', val[0])} min={0.25} max={2} step={0.25} />
                      <span className="text-sm font-mono w-20 text-center border rounded-md py-1 bg-neutral-800 border-neutral-600">{settings.defaultPlaybackRate.toFixed(2)}x</span>
                    </div>
                  </SettingItem>
                  <SettingItem label="Default Volume" description="Set the default volume level for new videos." className="col-span-full">
                     <div className="flex items-center gap-4">
                        <Slider value={[settings.defaultVolume]} onValueChange={(val) => handleSettingChange('defaultVolume', val[0])} max={1} step={0.05} />
                        <span className="text-sm font-mono w-20 text-center border rounded-md py-1 bg-neutral-800 border-neutral-600">{Math.round(settings.defaultVolume * 100)}%</span>
                     </div>
                  </SettingItem>
                  <SettingItem label="Seek Seconds" description="How many seconds to jump with arrow keys or skip buttons." className="col-span-full">
                     <div className="flex items-center gap-4">
                        <Slider value={[settings.seekSeconds]} onValueChange={(val) => handleSettingChange('seekSeconds', val[0])} min={1} max={30} step={1} />
                        <span className="text-sm font-mono w-20 text-center border rounded-md py-1 bg-neutral-800 border-neutral-600">{settings.seekSeconds}s</span>
                     </div>
                  </SettingItem>
                </TabsContent>
                 <TabsContent value="interface" className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <SettingItem label="Control Bar Size" description="Change the size of the bottom controls.">
                        <RadioGroup 
                            value={settings.controlBarSize} 
                            onValueChange={(value) => handleSettingChange('controlBarSize', value as 'small' | 'medium' | 'large')}
                            className="flex gap-4"
                        >
                            <div className="flex items-center space-x-2"><RadioGroupItem value="small" id="size-small" /><Label htmlFor="size-small">S</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="medium" id="size-medium" /><Label htmlFor="size-medium">M</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="large" id="size-large" /><Label htmlFor="size-large">L</Label></div>
                        </RadioGroup>
                    </SettingItem>
                    <SettingItem label="Auto-hide Controls" description="Automatically hide player controls during playback.">
                        <Switch checked={settings.autoHideControls} onCheckedChange={(val) => handleSettingChange('autoHideControls', val)} />
                    </SettingItem>
                    <SettingItem label="Show Title" description="Display the video title in the top-left corner.">
                        <Switch checked={settings.showTitle} onCheckedChange={(val) => handleSettingChange('showTitle', val)} />
                    </SettingItem>
                    <SettingItem label="Show Skip Buttons" description="Show the forward and backward skip buttons.">
                        <Switch checked={settings.showSkipButtons} onCheckedChange={(val) => handleSettingChange('showSkipButtons', val)} />
                    </SettingItem>
                    <SettingItem label="Show Clip Button" description="Show the button for marking clips.">
                        <Switch checked={settings.showClipButton} onCheckedChange={(val) => handleSettingChange('showClipButton', val)} />
                    </SettingItem>
                    <SettingItem label="Show PiP Button" description="Show the Picture-in-Picture button.">
                        <Switch checked={settings.showPipButton} onCheckedChange={(val) => handleSettingChange('showPipButton', val)} />
                    </SettingItem>
                     <SettingItem label="Show Settings Button" description="Show the settings button in the control bar.">
                        <Switch checked={settings.showSettingsButton} onCheckedChange={(val) => handleSettingChange('showSettingsButton', val)} />
                    </SettingItem>
                    <SettingItem label="Show Help Button" description="Show the help button for keyboard shortcuts.">
                        <Switch checked={settings.showHelpButton} onCheckedChange={(val) => handleSettingChange('showHelpButton', val)} />
                    </SettingItem>
                </TabsContent>
                 <TabsContent value="gestures" className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <SettingItem label="Single Click Play/Pause" description="Click anywhere on the video to play or pause.">
                        <Switch checked={settings.enableSingleClickPlayPause} onCheckedChange={(val) => handleSettingChange('enableSingleClickPlayPause', val)} />
                    </SettingItem>
                    <SettingItem label="Double-click Fullscreen" description="Double-click the video to enter/exit fullscreen.">
                        <Switch checked={settings.enableDoubleClickFullscreen} onCheckedChange={(val) => handleSettingChange('enableDoubleClickFullscreen', val)} />
                    </SettingItem>
                    <SettingItem label="Scroll to Adjust Volume" description="Use the mouse wheel over the player to change volume.">
                        <Switch checked={settings.enableScrollToAdjustVolume} onCheckedChange={(val) => handleSettingChange('enableScrollToAdjustVolume', val)} />
                    </SettingItem>
                    <SettingItem label="Swipe to Seek" description="Click and drag horizontally on the video to seek.">
                        <Switch checked={settings.enableSwipeSeek} onCheckedChange={(val) => handleSettingChange('enableSwipeSeek', val)} />
                    </SettingItem>
                </TabsContent>
                <TabsContent value="quality" className="space-y-6">
                    <SettingItem label="Default Quality" description="Resolution switching is not available for local files.">
                        <Select defaultValue="auto" disabled>
                            <SelectTrigger className="bg-neutral-800 border-neutral-600 w-40"><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="auto">Auto</SelectItem>
                                <SelectItem value="1080">1080p</SelectItem>
                                <SelectItem value="720">720p</SelectItem>
                                <SelectItem value="480">480p</SelectItem>
                            </SelectContent>
                        </Select>
                    </SettingItem>
                </TabsContent>
            </ScrollArea>
        </Tabs>
        <DialogFooter className="mt-4 pt-4 border-t border-neutral-700">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const SettingItem = ({label, description, children, className}: {label: string, description: string, children: React.ReactNode, className?: string}) => (
    <div className={className}>
      <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1">
              <Label>{label}</Label>
          </div>
          <div className="flex-shrink-0 pt-1">
              {children}
          </div>
      </div>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
    </div>
)

    