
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

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cardSize: 'small' | 'medium' | 'large';
  setCardSize: (size: 'small' | 'medium' | 'large') => void;
}

export function SettingsDialog({
  isOpen,
  onClose,
  cardSize,
  setCardSize,
}: SettingsDialogProps) {
    const [theme, setTheme] = React.useState('dark');

    React.useEffect(() => {
        const localTheme = localStorage.getItem('theme') || 'dark';
        setTheme(localTheme);
        document.documentElement.className = localTheme;
    }, []);


    const handleThemeChange = (isDark: boolean) => {
        const newTheme = isDark ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.className = newTheme;
    }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Customize the application to your liking.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Appearance</h3>
                <Separator />
                <div className="flex items-center justify-between">
                    <Label htmlFor="theme-switcher">Theme</Label>
                    <div className="flex items-center gap-2">
                        <span>Light</span>
                        <Switch
                            id="theme-switcher"
                            checked={theme === 'dark'}
                            onCheckedChange={handleThemeChange}
                        />
                        <span>Dark</span>
                    </div>
                </div>
                 <div className="space-y-3">
                    <Label>Media Card Size</Label>
                    <RadioGroup 
                        value={cardSize} 
                        onValueChange={(value) => setCardSize(value as 'small' | 'medium' | 'large')}
                        className="flex gap-4"
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="small" id="size-small" />
                            <Label htmlFor="size-small">Small</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="medium" id="size-medium" />
                            <Label htmlFor="size-medium">Medium</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="large" id="size-large" />
                            <Label htmlFor="size-large">Large</Label>
                        </div>
                    </RadioGroup>
                </div>
            </div>
            
             <div className="space-y-4">
                <h3 className="text-lg font-semibold">Data Management</h3>
                <Separator />
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <Label>Clear Local Media</Label>
                        <p className="text-sm text-muted-foreground">This will remove all uploaded files.</p>
                    </div>
                    <Button variant="destructive" onClick={() => {
                        alert("This feature is not yet implemented.");
                    }}>
                        Clear Data
                    </Button>
                </div>
             </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
