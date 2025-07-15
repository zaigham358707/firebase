"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { MediaFile } from "@/types";
import { ZoomIn, ZoomOut, RotateCw, Info, X } from "lucide-react";
import { format } from "date-fns";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface ImageViewerProps {
  media: MediaFile;
  onClose: () => void;
}

export function ImageViewer({ media, onClose }: ImageViewerProps) {
  const [scale, setScale] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [showInfo, setShowInfo] = React.useState(true);

  const isBlobUrl = media.url.startsWith('blob:');

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="p-0 border-0 max-w-6xl w-full h-[90vh] bg-background flex overflow-hidden">
        <DialogTitle asChild>
          <VisuallyHidden>{media.title}</VisuallyHidden>
        </DialogTitle>
        <div className="flex-1 relative flex items-center justify-center bg-muted/20 overflow-hidden">
            <motion.div 
                className="relative"
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.1}
                animate={{ scale, rotate: rotation }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
                <Image
                    src={media.url}
                    alt={media.title}
                    width={1920}
                    height={1080}
                    style={{objectFit:"contain"}}
                    className="max-w-full max-h-full"
                    data-ai-hint="media photo"
                    unoptimized={isBlobUrl}
                />
            </motion.div>
            <div className="absolute top-4 right-4 z-10">
                <Button variant="ghost" size="icon" onClick={onClose} className="bg-background/50 hover:bg-background/80">
                    <X />
                </Button>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-background/80 backdrop-blur-sm rounded-full p-2 flex items-center gap-2 shadow-lg">
                <Button variant="ghost" size="icon" onClick={() => setScale(s => s * 1.2)}><ZoomIn /></Button>
                <Button variant="ghost" size="icon" onClick={() => setScale(s => s / 1.2)}><ZoomOut /></Button>
                <Button variant="ghost" size="icon" onClick={() => setRotation(r => r + 90)}><RotateCw /></Button>
                <Separator orientation="vertical" className="h-6" />
                <Button variant={showInfo ? 'secondary': 'ghost'} size="icon" onClick={() => setShowInfo(s => !s)}><Info /></Button>
            </div>
        </div>
        <AnimatePresence>
            {showInfo && (
                <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="w-80 bg-background border-l p-4 flex-shrink-0 flex flex-col gap-4 overflow-y-auto"
                >
                    <h2 className="text-xl font-headline font-semibold">{media.title}</h2>
                    <Separator />
                    <div>
                        <h3 className="font-semibold mb-2">Metadata</h3>
                        <div className="text-sm space-y-1 text-muted-foreground">
                            <p><strong>Category:</strong> {media.category}</p>
                            {media.metadata.resolution && <p><strong>Resolution:</strong> {media.metadata.resolution}</p>}
                            <p><strong>Size:</strong> {(media.metadata.size / 1024 / 1024).toFixed(2)} MB</p>
                            <p><strong>Created:</strong> {format(new Date(media.metadata.createdAt), "PPP")}</p>
                        </div>
                    </div>
                     <Separator />
                    <div>
                        <h3 className="font-semibold mb-2">Tags</h3>
                        <div className="flex flex-wrap gap-2">
                            {media.tags.map(tag => (
                                <span key={tag} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">{tag}</span>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
