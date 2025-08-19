
"use client";

import * as React from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Trash2, X } from "lucide-react";
import type { Snapshot } from "@/types";

interface SnapshotGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  snapshots: Snapshot[];
  setSnapshots: React.Dispatch<React.SetStateAction<Snapshot[]>>;
}

export function SnapshotGallery({
  isOpen,
  onClose,
  snapshots,
  setSnapshots
}: SnapshotGalleryProps) {
  
  const handleDownload = (snapshot: Snapshot) => {
    const link = document.createElement('a');
    link.href = snapshot.dataUrl;
    link.download = `${snapshot.title.split('.')[0]}_${new Date(snapshot.timestamp * 1000).toISOString().replace(/[:.]/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleDelete = (id: string) => {
    setSnapshots(prev => prev.filter(s => s.id !== id));
  };
  
  const handleDeleteAll = () => {
    setSnapshots([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Snapshot Gallery</DialogTitle>
          <DialogDescription>
            Review and manage your captured snapshots.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="flex-grow border rounded-md p-4">
          {snapshots.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>No snapshots captured yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {snapshots.map((snapshot) => (
                <Card key={snapshot.id} className="overflow-hidden group">
                  <div className="relative aspect-video">
                    <Image
                      src={snapshot.dataUrl}
                      alt={snapshot.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="object-contain"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="icon" variant="secondary" onClick={() => handleDownload(snapshot)}>
                            <Download className="w-5 h-5"/>
                        </Button>
                        <Button size="icon" variant="destructive" onClick={() => handleDelete(snapshot.id)}>
                            <Trash2 className="w-5 h-5"/>
                        </Button>
                    </div>
                  </div>
                  <CardContent className="p-2">
                    <p className="text-xs font-medium truncate" title={snapshot.title}>
                      {snapshot.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @ {new Date(snapshot.timestamp * 1000).toISOString().substr(14, 5)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
        <DialogFooter>
          {snapshots.length > 0 && (
            <Button variant="destructive" onClick={handleDeleteAll}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
