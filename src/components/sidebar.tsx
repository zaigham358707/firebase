
"use client";

import type { Dispatch, SetStateAction } from "react";
import * as React from "react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarFooter
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MediaVerseLogo } from "./media-verse-logo";
import { Home, Star, Film, Folder, Settings, Search, Plus, Bot, FileVideo, FileImage, FileAudio, FileText, Archive, Clock, Sparkles, Copy, Tags, BarChart2, LayoutGrid } from "lucide-react";
import type { Category, View } from "@/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type FilterType = "all" | "video" | "image" | "audio" | "document" | "archive";

interface MediaVerseSidebarProps {
  activeView: View;
  setActiveView: Dispatch<SetStateAction<View>>;
  categories: Category[];
  filterType: FilterType;
  setFilterType: Dispatch<SetStateAction<FilterType>>;
  onSettingsClick: () => void;
}

export function MediaVerseSidebar({
  activeView,
  setActiveView,
  categories,
  filterType,
  setFilterType,
  onSettingsClick,
}: MediaVerseSidebarProps) {
  const isViewActive = (view: View) => {
    if (typeof view === "string" && typeof activeView === "string") {
      return view === activeView;
    }
    if (typeof view === "object" && typeof activeView === "object") {
      return view.id === activeView.id;
    }
    return false;
  };
  
  const handleFilterClick = (type: FilterType) => {
    setActiveView("dashboard");
    setFilterType(type);
  }

  return (
    <Sidebar collapsible="icon" className="border-r bg-sidebar text-sidebar-foreground">
      <SidebarHeader className="p-2 flex-row gap-2 items-center justify-between h-16">
        <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:-ml-8 transition-all duration-200">
          <MediaVerseLogo className="w-8 h-8 text-primary" />
          <span className="font-headline font-bold text-lg group-data-[collapsible=icon]:opacity-0">
            MediaVerse
          </span>
        </div>
        <SidebarTrigger className="group-data-[collapsible=icon]:rotate-180" />
      </SidebarHeader>

      <SidebarContent className="p-2">
        <div className="px-2 mb-2 group-data-[collapsible=icon]:hidden">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search files..." className="pl-8 h-9"/>
          </div>
        </div>

        <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="New"><Plus /><span>New</span></SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Auto"><Bot /><span>Auto</span></SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        
        <SidebarSeparator className="my-2" />
        
        <div className="px-4 text-xs font-semibold text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">VIEWS</div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("all")}
              isActive={isViewActive("dashboard") && filterType === 'all'}
              tooltip="All Files"
            >
              <Home />
              <span>All Files</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setActiveView("comparison")}
              isActive={isViewActive("comparison")}
              tooltip="Grid Player"
            >
              <LayoutGrid />
              <span>Grid Player</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator className="my-2" />
        
        <div className="px-4 text-xs font-semibold text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">FILE TYPES</div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("video")}
              isActive={isViewActive("dashboard") && filterType === 'video'}
              tooltip="Videos"
            >
              <FileVideo />
              <span>Videos</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("image")}
              isActive={isViewActive("dashboard") && filterType === 'image'}
              tooltip="Images"
            >
              <FileImage />
              <span>Images</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("audio")}
              isActive={isViewActive("dashboard") && filterType === 'audio'}
              tooltip="Audio"
            >
              <FileAudio />
              <span>Audio</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("document")}
              isActive={isViewActive("dashboard") && filterType === 'document'}
              tooltip="Documents"
            >
              <FileText />
              <span>Documents</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => handleFilterClick("archive")}
              isActive={isViewActive("dashboard") && filterType === 'archive'}
              tooltip="Archives"
            >
              <Archive />
              <span>Archives</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator className="my-2" />
        <div className="px-4 text-xs font-semibold text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">COLLECTIONS</div>
        
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setActiveView("favorites")}
              isActive={isViewActive("favorites")}
              tooltip="Favorites"
            >
              <Star />
              <span>Favorites</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setActiveView("fav-parts")}
              isActive={isViewActive("fav-parts")}
              tooltip="Favorite Clips"
            >
              <Film />
              <span>Favorite Clips</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
                onClick={() => setActiveView("recent")}
                isActive={isViewActive("recent")}
                tooltip="Recent"
            >
                <Clock />
                <span>Recent</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator className="my-2" />
        <div className="px-4 text-xs font-semibold text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">SMART</div>

        <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => setActiveView("large-files")}
                isActive={isViewActive("large-files")}
                tooltip="Large Files">
                <Sparkles /><span>Large Files</span>
               </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => setActiveView("duplicates")}
                isActive={isViewActive("duplicates")}
                tooltip="Duplicates">
                <Copy /><span>Duplicates</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => setActiveView("untagged")}
                isActive={isViewActive("untagged")}
                tooltip="Untagged">
                <Tags /><span>Untagged</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                 onClick={() => setActiveView("trending")}
                 isActive={isViewActive("trending")}
                 tooltip="Trending">
                 <BarChart2 /><span>Trending</span>
               </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>

      </SidebarContent>

      <SidebarFooter className="p-4 mt-auto group-data-[collapsible=icon]:hidden">
        <SidebarSeparator className="my-4"/>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings" onClick={onSettingsClick}>
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
