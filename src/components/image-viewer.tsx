
"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { MediaFile } from "@/types";
import { ZoomIn, ZoomOut, RotateCw, Info, X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageViewerProps {
  mediaFiles: MediaFile[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

export function ImageViewer({ mediaFiles, currentIndex, onIndexChange, onClose }: ImageViewerProps) {
  const [scale, setScale] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [showInfo, setShowInfo] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);
  const controlsTimeoutRef = React.useRef<NodeJS.Timeout>();

  const media = mediaFiles[currentIndex];
  if (!media) return null;

  const isBlobUrl = media.url.startsWith('blob:') || media.thumbnailUrl?.startsWith('blob:');

  const hideControls = React.useCallback(() => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
    }, 3000);
  }, []);
  
  React.useEffect(() => {
    hideControls();
    return () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    }
  }, [hideControls]);
  
  // Reset transform when image changes
  React.useEffect(() => {
    setScale(1);
    setRotation(0);
  }, [currentIndex]);


  const navigate = (direction: 'next' | 'prev') => {
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % mediaFiles.length
      : (currentIndex - 1 + mediaFiles.length) % mediaFiles.length;
    onIndexChange(newIndex);
  }

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') navigate('next');
        if (e.key === 'ArrowLeft') navigate('prev');
        if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, mediaFiles.length]);


  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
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
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onMouseMove={() => {
        setShowControls(true);
        hideControls();
      }}
      onClick={onClose}
    >
      <motion.div
        key={media.id}
        variants={imageVariants}
        className="relative w-full h-full flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div 
            className="relative"
            animate={{ scale, rotation }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
            <Image
                src={media.isLocal ? media.thumbnailUrl! : media.url}
                alt={media.title}
                width={1920}
                height={1080}
                className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
                data-ai-hint="media photo"
                unoptimized={isBlobUrl}
            />
        </motion.div>
      </motion.div>
      
      <AnimatePresence>
        {showControls && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 pointer-events-none"
            >
                <div className="absolute top-4 right-4 z-10 pointer-events-auto">
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-white bg-black/30 hover:bg-black/60 rounded-full">
                        <X />
                    </Button>
                </div>

                <div className="absolute top-4 left-4 text-white bg-black/30 backdrop-blur-sm rounded-lg p-2 pointer-events-auto">
                   <h3 className="font-bold">{media.title}</h3>
                   <p className="text-sm opacity-80">{currentIndex + 1} / {mediaFiles.length}</p>
                </div>

                <div className="absolute inset-y-0 left-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center" onClick={(e) => { e.stopPropagation(); navigate('prev'); }}>
                    <Button variant="ghost" size="icon" className="ml-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronLeft className="w-8 h-8"/>
                    </Button>
                </div>
                 <div className="absolute inset-y-0 right-0 w-1/5 group pointer-events-auto cursor-pointer flex items-center justify-end" onClick={(e) => { e.stopPropagation(); navigate('next'); }}>
                     <Button variant="ghost" size="icon" className="mr-4 text-white bg-black/30 hover:bg-black/60 rounded-full h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-8 h-8"/>
                    </Button>
                </div>


                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 backdrop-blur-sm rounded-full p-2 flex items-center gap-2 shadow-lg pointer-events-auto">
                    <Button variant="ghost" size="icon" onClick={() => navigate('prev')} className="text-white hover:text-white hover:bg-white/20"><ChevronLeft /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setScale(s => s * 1.2)} className="text-white hover:text-white hover:bg-white/20"><ZoomIn /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setScale(s => s / 1.2)} className="text-white hover:text-white hover:bg-white/20"><ZoomOut /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setRotation(r => r + 90)} className="text-white hover:text-white hover:bg-white/20"><RotateCw /></Button>
                    <div className="w-px h-6 bg-white/30 mx-2" />
                    <Button variant={showInfo ? 'secondary': 'ghost'} size="icon" onClick={() => setShowInfo(s => !s)} className="text-white hover:text-white hover:bg-white/20"><Info /></Button>
                    <Button variant="ghost" size="icon" onClick={() => navigate('next')} className="text-white hover:text-white hover:bg-white/20"><ChevronRight /></Button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
