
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
import { Badge } from "./ui/badge";

const shortcuts = [
    { action: "Toggle Global Play/Pause", key: "Space" },
    { action: "Seek Backward/Forward", key: "← / →" },
    { action: "Step one frame", key: ", / ." },
    { action: "Toggle Master Mute", key: "M" },
    { action: "Toggle Fullscreen", key: "F" },
    { action: "Sync all videos to 0:00", key: "R" },
    { action: "Open Snapshot Gallery", key: "G" },
    { action: "Toggle Focus for Slot", key: "1 - 9" },
    { action: "Open this Help Dialog", key: "?" },
];

export function HelpDialog({isOpen, onClose}: {isOpen: boolean, onClose: () => void}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Keyboard className="h-6 w-6"/> Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Use these shortcuts to control the grid player.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-2 items-center">
            {shortcuts.map(shortcut => (
                <React.Fragment key={shortcut.action}>
                    <p className="text-sm text-muted-foreground">{shortcut.action}</p>
                    <Badge variant="outline" className="font-mono text-xs">{shortcut.key}</Badge>
                </React.Fragment>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
