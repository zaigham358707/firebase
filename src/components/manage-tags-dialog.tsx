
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ManageTagsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (tagsToAdd: string[], tagsToRemove: string[]) => void;
  selectedCount: number;
}

export function ManageTagsDialog({ isOpen, onClose, onApply, selectedCount }: ManageTagsDialogProps) {
  const [tagsToAdd, setTagsToAdd] = React.useState("");
  const [tagsToRemove, setTagsToRemove] = React.useState("");

  const handleApply = () => {
    const toAdd = tagsToAdd.split(',').map(t => t.trim()).filter(Boolean);
    const toRemove = tagsToRemove.split(',').map(t => t.trim()).filter(Boolean);
    onApply(toAdd, toRemove);
  };

  React.useEffect(() => {
    if (isOpen) {
      setTagsToAdd("");
      setTagsToRemove("");
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Batch Edit Tags</DialogTitle>
          <DialogDescription>
            Add or remove tags for the {selectedCount} selected items. Use commas to separate multiple tags.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="tags-to-add">Tags to Add</Label>
            <Input
              id="tags-to-add"
              value={tagsToAdd}
              onChange={(e) => setTagsToAdd(e.target.value)}
              placeholder="e.g., vacation, summer, 4k"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tags-to-remove">Tags to Remove</Label>
            <Input
              id="tags-to-remove"
              value={tagsToRemove}
              onChange={(e) => setTagsToRemove(e.target.value)}
              placeholder="e.g., new, unprocessed"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleApply}>Apply Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
