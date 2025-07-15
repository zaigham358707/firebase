
"use client"

import * as React from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { FolderOpen, Save, Trash2 } from "lucide-react"
import { Input } from "./ui/input"
import type { GridStatePreset } from "@/types"

interface StateManagerPopoverProps {
    savedStates: GridStatePreset[];
    onSave: (name: string) => void;
    onLoad: (id: string) => void;
    onDelete: (id: string) => void;
}

export function StateManagerPopover({ savedStates, onSave, onLoad, onDelete }: StateManagerPopoverProps) {
  const [saveName, setSaveName] = React.useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (saveName.trim()) {
        onSave(saveName);
        setSaveName("");
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
            <FolderOpen className="w-4 h-4 mr-2" />
            Manage States
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Grid State Manager</h4>
            <p className="text-sm text-muted-foreground">
              Save or load your grid layouts and videos.
            </p>
          </div>
          <form onSubmit={handleSave} className="grid gap-2">
            <div className="flex gap-2">
                <Input
                    placeholder="New preset name..."
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                />
                <Button type="submit" size="icon" disabled={!saveName.trim()}>
                    <Save className="h-4 w-4"/>
                </Button>
            </div>
          </form>
          {savedStates.length > 0 && (
            <div className="space-y-2">
                <p className="text-sm font-medium">Load Preset</p>
                <div className="max-h-48 overflow-y-auto pr-2 space-y-1">
                    {savedStates.map(state => (
                        <div key={state.id} className="flex items-center justify-between gap-2 p-1 rounded-md hover:bg-muted group">
                            <button className="flex-grow text-left text-sm" onClick={() => onLoad(state.id)}>
                                {state.name}
                            </button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => onDelete(state.id)}>
                                <Trash2 className="h-4 w-4 text-destructive"/>
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
