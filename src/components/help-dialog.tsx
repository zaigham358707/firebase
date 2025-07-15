
"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const shortcuts = [
    { keys: ["Space"], description: "Toggle Play/Pause" },
    { keys: ["F"], description: "Toggle Fullscreen" },
    { keys: ["M"], description: "Toggle Mute" },
    { keys: ["P"], description: "Toggle Picture-in-Picture" },
    { keys: ["←", "→"], description: "Seek timeline by 5 seconds" },
    { keys: ["?", "Esc"], description: "Show/Hide this help dialog" },
]

export function HelpDialog({isOpen, onClose}: {isOpen: boolean, onClose: () => void}) {

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Use these shortcuts to control the video player.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 py-2">
            {shortcuts.map(shortcut => (
                <React.Fragment key={shortcut.description}>
                    <div className="flex items-center gap-1 justify-end">
                        {shortcut.keys.map(key => (
                           <kbd key={key} className="pointer-events-none inline-flex h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium text-muted-foreground opacity-100">
                             {key}
                           </kbd>
                        ))}
                    </div>
                    <p className="text-sm text-muted-foreground">{shortcut.description}</p>
                </React.Fragment>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
