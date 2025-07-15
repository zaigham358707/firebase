
"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "./ui/badge";
import { PartyPopper } from "lucide-react";

const features = [
    {
        title: "Drag & Drop File Loading",
        description: "Quickly load videos by dragging and dropping them into any empty grid slot.",
        category: "New"
    },
    {
        title: "Persistent Grid State",
        description: "Your layout and loaded videos are now automatically saved and restored on page load.",
        category: "New"
    },
    {
        title: "Save & Load Presets",
        description: "Save your favorite grid configurations as named presets and load them anytime.",
        category: "New"
    },
    {
        title: "Webcam Support",
        description: "Add your live webcam feed as a video source directly into the grid.",
        category: "New"
    },
    {
        title: "Advanced Transform Controls",
        description: "Individually scale, skew, and translate videos for precise alignment.",
        category: "Improved"
    },
    {
        title: "Frame-by-Frame Seeking",
        description: "Use the new master controls to step through videos one frame at a time.",
        category: "Improved"
    },
    {
        title: "Complete UI/UX Overhaul",
        description: "A redesigned professional interface for a more intuitive and powerful experience.",
        category: "Redesign"
    }
]

export function WhatsNewDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button id="whats-new-trigger" variant="ghost" size="icon">
          <PartyPopper className="h-5 w-5 text-yellow-400" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><PartyPopper className="h-6 w-6 text-yellow-400"/> What's New in Grid Player</DialogTitle>
          <DialogDescription>
            Check out the latest features and improvements we've added.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
            {features.map((feature) => (
                <div key={feature.title} className="flex items-start gap-3">
                    <div>
                        <Badge variant={feature.category === "New" ? "default" : "secondary"}>{feature.category}</Badge>
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold">{feature.title}</p>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                </div>
            ))}
        </div>
        <DialogFooter>
          <DialogTrigger asChild>
            <Button>Got it, thanks!</Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
