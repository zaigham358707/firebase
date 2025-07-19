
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
import type { Category } from "@/types";
import { Plus, Trash2, Edit2, Check, X, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Textarea } from "./ui/textarea";

interface ManageCategoriesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  onAutoCategorize: (keywords: string) => void;
}

export function ManageCategoriesDialog({
  isOpen,
  onClose,
  categories,
  setCategories,
  onAutoCategorize,
}: ManageCategoriesDialogProps) {
  const [newCategoryName, setNewCategoryName] = React.useState("");
  const [editingCategoryId, setEditingCategoryId] = React.useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = React.useState("");
  const [keywords, setKeywords] = React.useState("");
  const { toast } = useToast();

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim() === "") {
      toast({
        variant: "destructive",
        title: "Invalid Name",
        description: "Category name cannot be empty.",
      });
      return;
    }
    if (categories.find(c => c.name.toLowerCase() === newCategoryName.trim().toLowerCase())) {
        toast({
            variant: "destructive",
            title: "Duplicate Category",
            description: "A category with this name already exists.",
        });
        return;
    }

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: newCategoryName.trim(),
      count: 0, 
    };
    setCategories((prev) => [...prev, newCategory].sort((a,b) => a.name.localeCompare(b.name)));
    setNewCategoryName("");
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    toast({
        title: "Category Deleted",
        description: "Files in this category are now 'Uncategorized'.",
    })
  };

  const handleStartEditing = (category: Category) => {
    setEditingCategoryId(category.id);
    setEditingCategoryName(category.name);
  };
  
  const handleCancelEditing = () => {
    setEditingCategoryId(null);
    setEditingCategoryName("");
  };

  const handleSaveEdit = () => {
    if (!editingCategoryId || editingCategoryName.trim() === "") {
        handleCancelEditing();
        return;
    }
    
    setCategories(prev => prev.map(c => 
        c.id === editingCategoryId ? { ...c, name: editingCategoryName.trim() } : c
    ));
    handleCancelEditing();
  };
  
  const handleAutoCategorize = () => {
    onAutoCategorize(keywords);
    setKeywords("");
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Categories</DialogTitle>
          <DialogDescription>
            Add, rename, delete, or auto-generate categories.
          </DialogDescription>
        </DialogHeader>
        
        <Accordion type="multiple" defaultValue={['manual']} className="w-full">
            <AccordionItem value="manual">
                <AccordionTrigger>Manual Management</AccordionTrigger>
                <AccordionContent>
                    <form onSubmit={handleAddCategory} className="flex items-center gap-2 py-2">
                        <Input
                          placeholder="New category name..."
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                        />
                        <Button type="submit" size="icon">
                          <Plus className="h-4 w-4" />
                        </Button>
                    </form>
                    <Separator className="my-2"/>
                    <ScrollArea className="h-48 pr-4 -mr-4">
                        <div className="space-y-2">
                            {categories.length > 0 ? categories.map((category) => (
                                <div
                                    key={category.id}
                                    className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50"
                                >
                                {editingCategoryId === category.id ? (
                                    <div className="flex items-center gap-2 flex-grow">
                                        <Input 
                                            value={editingCategoryName}
                                            onChange={(e) => setEditingCategoryName(e.target.value)}
                                            className="h-8"
                                            onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                                        />
                                         <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:text-green-600" onClick={handleSaveEdit}><Check className="h-4 w-4"/></Button>
                                         <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={handleCancelEditing}><X className="h-4 w-4"/></Button>
                                    </div>
                                ) : (
                                    <>
                                        <span className="text-sm font-medium">{category.name}</span>
                                        <div className="flex items-center">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleStartEditing(category)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteCategory(category.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </>
                                )}
                                </div>
                            )) : (
                                <p className="text-sm text-center text-muted-foreground py-8">No custom categories yet.</p>
                            )}
                        </div>
                    </ScrollArea>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="auto">
                <AccordionTrigger>Auto-Categorize by Keyword</AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                            Enter keywords (one per line). A new category will be created for each keyword, and files with matching titles will be added.
                        </p>
                        <Textarea 
                            placeholder="Arijit Singh&#10;Vacation 2024&#10;Project X"
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            className="h-32"
                        />
                        <Button onClick={handleAutoCategorize} className="w-full">
                            <Wand2 className="w-4 h-4 mr-2"/>
                            Run Auto-Categorizer
                        </Button>
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
