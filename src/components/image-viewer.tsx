"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { MediaFile } from "@/types";
import { ZoomIn, ZoomOut, RotateCw, Info, X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageViewerProps {
  media: MediaFile;
  onClose: () => void;
}

export function ImageViewer({ media, onClose }: ImageViewerProps) {
  const [scale, setScale] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [showInfo, setShowInfo] = React.useState(false);

  const isBlobUrl = media.url.startsWith('blob:');

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const imageVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: "spring", damping: 25, stiffness: 120 } },
    exit: { scale: 0.8, opacity: 0, transition: { duration: 0.15 } },
  };

  return (
    <motion.div
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        variants={imageVariants}
        className="relative w-auto h-auto max-w-[90vw] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div 
            className="relative"
            animate={{ scale, rotate: rotation }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
            <Image
                src={media.url}
                alt={media.title}
                width={1920}
                height={1080}
                style={{objectFit:"contain"}}
                className="max-w-full max-h-full rounded-lg shadow-2xl"
                data-ai-hint="media photo"
                unoptimized={isBlobUrl}
            />
        </motion.div>
      </motion.div>
      
      <div className="absolute top-4 right-4 z-10">
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white bg-black/30 hover:bg-black/60 rounded-full">
              <X />
          </Button>
      </div>
      
      <Button variant="ghost" size="icon" className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12">
        <ChevronLeft className="w-8 h-8"/>
      </Button>
      <Button variant="ghost" size="icon" className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12">
        <ChevronRight className="w-8 h-8"/>
      </Button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 backdrop-blur-sm rounded-full p-2 flex items-center gap-2 shadow-lg">
          <Button variant="ghost" size="icon" onClick={() => setScale(s => s * 1.2)} className="text-white hover:text-white hover:bg-white/20"><ZoomIn /></Button>
          <Button variant="ghost" size="icon" onClick={() => setScale(s => s / 1.2)} className="text-white hover:text-white hover:bg-white/20"><ZoomOut /></Button>
          <Button variant="ghost" size="icon" onClick={() => setRotation(r => r + 90)} className="text-white hover:text-white hover:bg-white/20"><RotateCw /></Button>
          <div className="w-px h-6 bg-white/30 mx-2" />
          <Button variant={showInfo ? 'secondary': 'ghost'} size="icon" onClick={() => setShowInfo(s => !s)} className="text-white hover:text-white hover:bg-white/20"><Info /></Button>
      </div>
    </motion.div>
  );
}
