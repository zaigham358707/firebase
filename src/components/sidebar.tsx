
"use client";

import type { Dispatch, SetStateAction } from "react";
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MediaVerseLogo } from "./media-verse-logo";
import { Home, Star, Film, Folder, Settings, LayoutGrid, Clock, Sparkles, Copy, Tags, Bot, ChevronDown, PlusCircle, UploadCloud } from "lucide-react";
import type { Category, View } from "@/types";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface MediaVerseSidebarProps {
  activeView: View;
  setActiveView: Dispatch<SetStateAction<View>>;
  categories: Category[];
  onSettingsClick: () => void;
  onManageCategories: () => void;
  categoryToDragOver: string | null;
}

const MemoizedSidebar = ({
  activeView,
  setActiveView,
  categories,
  onSettingsClick,
  onManageCategories,
  categoryToDragOver
}: MediaVerseSidebarProps) => {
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
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:-ml-8 transition-all duration-200">
          <MediaVerseLogo className="w-8 h-8 text-primary" />
          <span className="font-headline font-bold text-lg group-data-[collapsible=icon]:opacity-0">
            MediaVerse
          </span>
        </div>
        <SidebarTrigger className="group-data-[collapsible=icon]:rotate-180" />
      </SidebarHeader>

      <SidebarContent>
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
        
        <Accordion type="multiple" defaultValue={['main', 'collections', 'smart', 'categories']} className="w-full">
            <AccordionItem value="main" className="border-none">
                <AccordionTrigger className="px-2 text-xs font-semibold text-muted-foreground uppercase hover:no-underline justify-start gap-1 group-data-[collapsible=icon]:hidden">
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [&[data-state=open]]:-rotate-90"/> Library
                </AccordionTrigger>
                <AccordionContent className="p-0 pl-2">
                    <SidebarMenu>
                      <SidebarMenuItem>
                          <SidebarMenuButton asChild isActive={isViewActive("uploads")}>
                            <Link href="/uploads">
                                <UploadCloud/>
                                <span>Manage Uploads</span>
                            </Link>
                          </SidebarMenuButton>
                      </SidebarMenuItem>
                       <SidebarMenuItem>
                          <SidebarMenuButton asChild isActive={isViewActive("ai-assistant")}>
                            <Link href="/ai-assistant">
                                <Bot />
                                <span>AI Assistant</span>
                            </Link>
                          </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                </AccordionContent>
            </AccordionItem>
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
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [&[data-state=open]]:-rotate-90"/> Smart Filters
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
            
            <AccordionItem value="categories" className="border-none">
                <AccordionTrigger className="px-2 text-xs font-semibold text-muted-foreground uppercase hover:no-underline justify-start gap-1 group-data-[collapsible=icon]:hidden">
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [&[data-state=open]]:-rotate-90"/> Categories
                </AccordionTrigger>
                <AccordionContent className="p-0 pl-2">
                     <SidebarMenu>
                        {categories.map(category => {
                           const {setNodeRef} = useDroppable({
                                id: `category-drop-${category.id}`,
                           });
                           const isDragOver = categoryToDragOver === `category-drop-${category.id}`;
                           return (
                                <SidebarMenuItem key={category.id} ref={setNodeRef}>
                                  <SidebarMenuButton 
                                    onClick={() => setActiveView(category)}
                                    isActive={isViewActive(category)}
                                    tooltip={category.name}
                                    className={cn(isDragOver && "bg-primary/20 text-primary-foreground")}>
                                    <Folder /><span>{category.name}</span>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                           )
                        })}
                        <SidebarMenuItem>
                            <SidebarMenuButton onClick={onManageCategories} className="text-muted-foreground hover:text-foreground">
                                <PlusCircle className="text-green-500" />
                                <span>Manage Categories</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </SidebarContent>

      <SidebarFooter className="mt-auto">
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

export const MediaVerseSidebar = React.memo(MemoizedSidebar);
