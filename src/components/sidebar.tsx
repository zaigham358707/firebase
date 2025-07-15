"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MediaVerseLogo } from "./media-verse-logo";
import { Home, Star, Film, Folder, Settings, Clapperboard } from "lucide-react";
import type { Category } from "@/types";
import { Button } from "./ui/button";

type View = "dashboard" | "favorites" | "fav-parts" | "scenes" | Category | 'search';

interface MediaVerseSidebarProps {
  activeView: View;
  setActiveView: Dispatch<SetStateAction<View>>;
  categories: Category[];
}

export function MediaVerseSidebar({
  activeView,
  setActiveView,
  categories,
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

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="p-2 flex-row gap-2 items-center justify-between">
        <div className="flex items-center gap-2 p-2 group-data-[collapsible=icon]:-ml-8 transition-all duration-200">
          <MediaVerseLogo className="w-8 h-8 text-primary" />
          <span className="font-headline font-semibold text-lg group-data-[collapsible=icon]:opacity-0">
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
              tooltip="Dashboard"
            >
              <Home />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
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
              onClick={() => setActiveView("scenes")}
              isActive={isViewActive("scenes")}
              tooltip="Scenes"
            >
              <Clapperboard />
              <span>Scenes</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setActiveView("fav-parts")}
              isActive={isViewActive("fav-parts")}
              tooltip="Favorite Parts"
            >
              <Film />
              <span>Fav Parts</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator className="my-4" />

        <Accordion type="single" collapsible defaultValue="categories">
          <AccordionItem value="categories" className="border-none">
            <AccordionTrigger className="px-2 py-1.5 text-sm hover:no-underline hover:bg-muted rounded-md group-data-[collapsible=icon]:justify-center">
              <div className="flex items-center gap-2">
                <Folder className="w-4 h-4" />
                <span className="group-data-[collapsible=icon]:hidden">
                  Categories
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-2 group-data-[collapsible=icon]:hidden">
              <div className="flex flex-col gap-1 ml-4 pl-2 border-l">
                {categories.map((cat) => (
                  <Button
                    key={cat.id}
                    variant="ghost"
                    size="sm"
                    className={`justify-start w-full ${
                      typeof activeView === 'object' && activeView.id === cat.id ? 'bg-accent text-accent-foreground' : ''
                    }`}
                    onClick={() => setActiveView(cat)}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </SidebarContent>

      <SidebarContent className="p-2 mt-auto">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
