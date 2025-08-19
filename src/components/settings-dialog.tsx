
"use client";

import * as React from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import type { AppSettings } from "@/types";
import { Trash2 } from "lucide-react";


interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  onDeleteData: () => void;
}

type SettingsKey = keyof AppSettings;

export function SettingsDialog({
  isOpen,
  onClose,
  settings,
  setSettings,
  onDeleteData,
}: SettingsDialogProps) {

  const handleSettingChange = (key: SettingsKey, value: any) => {
    setSettings({ ...settings, [key]: value });
  };
  
  const handleThemeChange = (isDark: boolean) => {
    const newTheme = isDark ? 'dark' : 'light';
    handleSettingChange('theme', newTheme);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[640px] h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Application Settings</DialogTitle>
          <DialogDescription>
            Customize the application to your liking. Your preferences are saved automatically.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="appearance" className="flex-grow flex flex-col min-h-0">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="appearance">Appearance</TabsTrigger>
                <TabsTrigger value="cards">Card Content</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>
            <ScrollArea className="flex-grow mt-4 pr-4">
                <TabsContent value="appearance" className="space-y-6">
                    <SettingSection title="Theme & Colors">
                        <SettingItem label="Theme" description="Switch between light and dark mode.">
                            <div className="flex items-center gap-2">
                                <span>Light</span>
                                <Switch
                                    id="theme-switcher"
                                    checked={settings.theme === 'dark'}
                                    onCheckedChange={handleThemeChange}
                                />
                                <span>Dark</span>
                            </div>
                        </SettingItem>
                    </SettingSection>
                     <SettingSection title="Animations">
                        <SettingItem label="Enable Animations" description="Toggle all UI animations for a faster experience.">
                             <Switch
                                checked={settings.enableAnimations}
                                onCheckedChange={(value) => handleSettingChange('enableAnimations', value)}
                            />
                        </SettingItem>
                        <SettingItem label="Animation Speed" description="Control the speed of UI animations.">
                            <RadioGroup 
                                value={settings.animationSpeed} 
                                onValueChange={(value) => handleSettingChange('animationSpeed', value as 'fast'|'normal'|'slow')}
                                className="flex gap-4"
                                disabled={!settings.enableAnimations}
                            >
                                <div className="flex items-center space-x-2"><RadioGroupItem value="slow" id="speed-slow" /><Label htmlFor="speed-slow">Slow</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="normal" id="speed-normal" /><Label htmlFor="speed-normal">Normal</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="fast" id="speed-fast" /><Label htmlFor="speed-fast">Fast</Label></div>
                            </RadioGroup>
                        </SettingItem>
                    </SettingSection>
                </TabsContent>
                
                 <TabsContent value="cards" className="space-y-6">
                    <SettingSection title="Displayed Information">
                        <p className="text-sm text-muted-foreground col-span-2">Choose what metadata to show on cards.</p>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                            <SwitchWithLabel checked={settings.showTags} onCheckedChange={(val) => handleSettingChange('showTags', val)}>Show Tags</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showSize} onCheckedChange={(val) => handleSettingChange('showSize', val)}>Show File Size</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showDate} onCheckedChange={(val) => handleSettingChange('showDate', val)}>Show Creation Date</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showDuration} onCheckedChange={(val) => handleSettingChange('showDuration', val)}>Show Duration</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showResolution} onCheckedChange={(val) => handleSettingChange('showResolution', val)}>Show Resolution</SwitchWithLabel>
                             <SwitchWithLabel checked={settings.showCategory} onCheckedChange={(val) => handleSettingChange('showCategory', val)}>Show Category</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showFavoriteIcon} onCheckedChange={(val) => handleSettingChange('showFavoriteIcon', val)}>Show Favorite Heart</SwitchWithLabel>
                            <SwitchWithLabel checked={settings.showRating} onCheckedChange={(val) => handleSettingChange('showRating', val)}>Show Star Rating</SwitchWithLabel>
                        </div>
                    </SettingSection>
                 </TabsContent>
                 <TabsContent value="advanced" className="space-y-6">
                    <SettingSection title="Playback Behavior">
                        <SettingItem label="Open in External Player" description="Open media in your OS default application instead of the in-app player.">
                            <Switch
                                checked={settings.openInExternalPlayer}
                                onCheckedChange={(value) => handleSettingChange('openInExternalPlayer', value)}
                            />
                        </SettingItem>
                    </SettingSection>
                    <SettingSection title="Data Management">
                        <SettingItem label="Clear Local Data" description="This will remove all uploaded files, clips, and categories. This action is irreversible.">
                            <Button variant="destructive" onClick={onDeleteData}>
                                <Trash2 className="w-4 h-4 mr-2"/>
                                Clear All Local Data
                            </Button>
                        </SettingItem>
                         <SettingItem label="Reset Settings" description="Restores all app and player settings to their default values.">
                            <Button variant="outline" onClick={() => {
                                localStorage.removeItem('mediaVerseSettings');
                                localStorage.removeItem('videoPlayerSettings');
                                window.location.reload();
                            }}>
                                Reset All Settings
                            </Button>
                        </SettingItem>
                    </SettingSection>
                 </TabsContent>
            </ScrollArea>
        </Tabs>

        <DialogFooter className="mt-auto pt-4 border-t">
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const SettingSection = ({ title, children }: {title: string, children: React.ReactNode}) => (
    <div className="space-y-4">
        <h3 className="text-lg font-headline font-semibold">{title}</h3>
        <Separator />
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const SettingItem = ({label, description, children}: {label: string, description: string, children: React.ReactNode}) => (
    <div className="flex items-start justify-between">
        <div className="space-y-1">
            <Label>{label}</Label>
            <p className="text-sm text-muted-foreground pr-8">{description}</p>
        </div>
        <div className="flex-shrink-0 pt-1">
            {children}
        </div>
    </div>
)

const SwitchWithLabel = ({checked, onCheckedChange, children}: {checked: boolean, onCheckedChange: (val: boolean) => void, children: React.ReactNode}) => (
    <div className="flex items-center space-x-2">
        <Switch id={children as string} checked={checked} onCheckedChange={onCheckedChange} />
        <Label htmlFor={children as string} className="cursor-pointer">{children}</Label>
    </div>
)

    
