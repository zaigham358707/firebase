
"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Keyboard } from "lucide-react";

const initialShortcuts = [
    { action: "Toggle Play/Pause", defaultKey: "Space", key: " " },
    { action: "Toggle Fullscreen", defaultKey: "F", key: "f" },
    { action: "Toggle Mute", defaultKey: "M", key: "m" },
    { action: "Toggle Picture-in-Picture", defaultKey: "P", key: "p" },
    { action: "Seek Backward", defaultKey: "←", key: "arrowleft" },
    { action: "Seek Forward", defaultKey: "→", key: "arrowright" },
    { action: "Show/Hide Help", defaultKey: "?", key: "?" },
];

export function HelpDialog({isOpen, onClose}: {isOpen: boolean, onClose: () => void}) {
  const [shortcuts, setShortcuts] = React.useState(initialShortcuts);

  const handleKeyChange = (action: string, newKey: string) => {
    setShortcuts(prev => prev.map(sc => sc.action === action ? {...sc, defaultKey: newKey.length === 1 ? newKey.toUpperCase() : newKey} : sc))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Keyboard className="h-6 w-6"/> Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Use these shortcuts to control the video player. Click to customize.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-2 items-center">
            {shortcuts.map(shortcut => (
                <React.Fragment key={shortcut.action}>
                    <p className="text-sm text-muted-foreground">{shortcut.action}</p>
                    <Input
                      value={shortcut.defaultKey}
                      onChange={(e) => handleKeyChange(shortcut.action, e.target.value)}
                      className="h-7 w-20 text-center font-mono text-xs"
                      maxLength={15}
                    />
                </React.Fragment>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
