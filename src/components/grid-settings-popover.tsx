
"use client";

import * as React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "./ui/separator";
import type { AppSettings } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { SlidersHorizontal } from "lucide-react";

interface GridSettingsPopoverProps {
  children: React.ReactNode;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
}

type SettingsKey = keyof AppSettings;

export function GridSettingsPopover({ children, settings, setSettings }: GridSettingsPopoverProps) {
  
  const handleSettingChange = (key: SettingsKey, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Grid Layout Settings</h4>
            <p className="text-sm text-muted-foreground">
              Customize the appearance of the media grid.
            </p>
          </div>
          <Separator />
          <div className="grid gap-y-4">
             <SettingItem label="Media Card Size" description="How large should the media cards be?">
                 <RadioGroup 
                    value={settings.cardSize} 
                    onValueChange={(value) => handleSettingChange('cardSize', value as 'small' | 'medium' | 'large' | 'extralarge')}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="small" id="pop-size-small" /><Label htmlFor="pop-size-small">S</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="medium" id="pop-size-medium" /><Label htmlFor="pop-size-medium">M</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="large" id="pop-size-large" /><Label htmlFor="pop-size-large">L</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="extralarge" id="pop-size-extralarge" /><Label htmlFor="pop-size-extralarge">XL</Label></div>
                </RadioGroup>
            </SettingItem>
             <SettingItem label="Card Style" description="Visual style of the media cards.">
               <RadioGroup 
                    value={settings.cardStyle} 
                    onValueChange={(value) => handleSettingChange('cardStyle', value as 'default'|'flat'|'minimal')}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="default" id="pop-style-default" /><Label htmlFor="pop-style-default">Default</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="flat" id="pop-style-flat" /><Label htmlFor="pop-style-flat">Flat</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="minimal" id="pop-style-minimal" /><Label htmlFor="pop-style-minimal">Minimal</Label></div>
                </RadioGroup>
            </SettingItem>
             <SettingItem label="Hover Effect" description="Effect on mouse over.">
               <RadioGroup 
                    value={settings.hoverEffect} 
                    onValueChange={(value) => handleSettingChange('hoverEffect', value as 'glow'|'scale'|'none')}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="glow" id="pop-hover-glow" /><Label htmlFor="pop-hover-glow">Glow</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="scale" id="pop-hover-scale" /><Label htmlFor="pop-hover-scale">Scale</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="none" id="pop-hover-none" /><Label htmlFor="pop-hover-none">None</Label></div>
                </RadioGroup>
            </SettingItem>
            <SettingItem label="Thumbnail Fit" description="How thumbnails fit their container.">
               <RadioGroup 
                    value={settings.thumbnailFit} 
                    onValueChange={(value) => handleSettingChange('thumbnailFit', value as 'cover'|'contain')}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="cover" id="pop-fit-cover" /><Label htmlFor="pop-fit-cover">Cover</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="contain" id="pop-fit-contain" /><Label htmlFor="pop-fit-contain">Contain</Label></div>
                </RadioGroup>
            </SettingItem>
            <Separator />
             <SettingItem label="Default Sort Order" description="How files are sorted by default.">
                <Select value={settings.defaultSort} onValueChange={(value) => handleSettingChange('defaultSort', value)}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select sort order" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="createdAt-desc">Newest First</SelectItem>
                        <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                        <SelectItem value="title-asc">Title (A-Z)</SelectItem>
                        <SelectItem value="title-desc">Title (Z-A)</SelectItem>
                        <SelectItem value="size-desc">Size (Largest First)</SelectItem>
                        <SelectItem value="size-asc">Size (Smallest First)</SelectItem>
                    </SelectContent>
                </Select>
            </SettingItem>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const SettingItem = ({label, description, children}: {label: string, description: string, children: React.ReactNode}) => (
    <div className="grid gap-2">
        <div className="flex items-baseline justify-between">
            <Label>{label}</Label>
        </div>
        <p className="text-xs text-muted-foreground -mt-2">{description}</p>
        <div className="flex-shrink-0 pt-1">
            {children}
        </div>
    </div>
)
