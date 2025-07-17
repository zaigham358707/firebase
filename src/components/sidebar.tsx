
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
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MediaVerseLogo } from "./media-verse-logo";
import { Home, Star, Film, Folder, Settings, Search, Plus, Bot, FileVideo, FileImage, FileAudio, FileText, Archive, Clock, Sparkles, Copy, Tags, BarChart2, LayoutGrid, ChevronDown } from "lucide-react";
import type { Category, View } from "@/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface MediaVerseSidebarProps {
  activeView: View;
  setActiveView: Dispatch<SetStateAction<View>>;
  categories: Category[];
  onSettingsClick: () => void;
}

export function MediaVerseSidebar({
  activeView,
  setActiveView,
  categories,
  onSettingsClick,
}: MediaVerseSidebarProps) {
  const isViewActive = (view: View) => {
    if (typeof view === "string" && typeof activeView === "string") {
      return view === activeView;
    }
    if (typeof view === "object" && typeof activeView === "object" && view.id && activeView.id) {
      return view.id === activeView.id;
    }
    return false;
  };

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
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setActiveView("dashboard")}
              isActive={isViewActive("dashboard")}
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
        
        <Accordion type="multiple" defaultValue={['collections', 'smart']} className="w-full">
            <AccordionItem value="collections" className="border-none">
                <AccordionTrigger className="px-2 text-xs font-semibold text-muted-foreground uppercase hover:no-underline justify-start gap-1 group-data-[collapsible=icon]:hidden">
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [&[data-state=open]]:-rotate-90"/> Collections
                </AccordionTrigger>
                <AccordionContent className="p-0 pl-2">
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
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="smart" className="border-none">
                <AccordionTrigger className="px-2 text-xs font-semibold text-muted-foreground uppercase hover:no-underline justify-start gap-1 group-data-[collapsible=icon]:hidden">
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [&[data-state=open]]:-rotate-90"/> Smart
                </AccordionTrigger>
                <AccordionContent className="p-0 pl-2">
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
                    </SidebarMenu>
                </AccordionContent>
            </AccordionItem>
        </Accordion>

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
