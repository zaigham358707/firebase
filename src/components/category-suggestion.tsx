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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile } from "@/types";
import { suggestCategories } from "@/ai/flows/categorize-media";
import { Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";

interface CategorySuggestionProps {
  media: MediaFile;
  onClose: () => void;
  onApplyCategory: (mediaId: string, category: string) => void;
}

export function CategorySuggestion({
  media,
  onClose,
  onApplyCategory,
}: CategorySuggestionProps) {
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    const getSuggestions = async () => {
      setIsLoading(true);
      try {
        const fileDescription = `Title: ${media.title}. Tags: ${media.tags.join(", ")}. Current Category: ${media.category}`;
        const result = await suggestCategories({ fileDescription });
        setSuggestions(result.suggestedCategories);
      } catch (error) {
        console.error("Failed to get category suggestions:", error);
        toast({
          variant: "destructive",
          title: "AI Error",
          description: "Could not fetch category suggestions.",
        });
        onClose();
      } finally {
        setIsLoading(false);
      }
    };
    getSuggestions();
  }, [media, toast, onClose]);

  const handleApply = () => {
    if (selectedCategory) {
      onApplyCategory(media.id, selectedCategory);
      toast({
        title: "Category Updated",
        description: `"${media.title}" moved to "${selectedCategory}".`,
      });
      onClose();
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Category Suggestions</DialogTitle>
          <DialogDescription>
            For <span className="font-semibold">{media.title}</span>. Current category: <Badge variant="secondary">{media.category}</Badge>
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Select a new category:</p>
            {suggestions.map((category) => (
              <div
                key={category}
                className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => setSelectedCategory(category)}
              >
                <Checkbox
                  id={category}
                  checked={selectedCategory === category}
                  onCheckedChange={() => setSelectedCategory(category)}
                />
                <label
                  htmlFor={category}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  {category}
                </label>
              </div>
            ))}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={!selectedCategory || isLoading}>
            Apply Category
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
