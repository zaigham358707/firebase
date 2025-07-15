
"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { ScrollArea } from "./ui/scroll-area";
import type { UploadTask } from "@/types";
import { CheckCircle2, ChevronUp, File, X, XCircle } from "lucide-react";

interface UploadProgressProps {
  tasks: UploadTask[];
  onClearCompleted: () => void;
}

export function UploadProgress({ tasks, onClearCompleted }: UploadProgressProps) {
  const [isOpen, setIsOpen] = React.useState(true);
  const hasTasks = tasks.length > 0;
  const inProgressTasks = tasks.filter(t => t.status !== 'complete' && t.status !== 'error');
  const hasCompletedTasks = tasks.some(t => t.status === 'complete' || t.status === 'error');

  React.useEffect(() => {
    if (hasTasks) {
      setIsOpen(true);
    }
  }, [hasTasks]);

  if (!hasTasks) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        className="fixed bottom-4 right-4 z-50 w-full max-w-sm"
      >
        <Card className="shadow-2xl bg-card/80 backdrop-blur-lg">
          <CardHeader className="p-3 flex-row items-center justify-between cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
            <CardTitle className="text-base">
                {inProgressTasks.length > 0 ? `Uploading ${inProgressTasks.length} file(s)...` : "Uploads Complete"}
            </CardTitle>
            <div className="flex items-center gap-2">
                 {hasCompletedTasks && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); onClearCompleted(); }}>
                        <X/>
                    </Button>
                )}
                <Button variant="ghost" size="icon" className="h-7 w-7">
                    <ChevronUp className={`transition-transform ${isOpen ? '' : 'rotate-180'}`} />
                </Button>
            </div>
          </CardHeader>
          {isOpen && (
            <CardContent className="p-0">
              <ScrollArea className="h-full max-h-64 border-t">
                <div className="p-3 space-y-3">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {task.status === 'complete' ? <CheckCircle2 className="text-green-500"/> :
                         task.status === 'error' ? <XCircle className="text-destructive"/> :
                         <File className="text-muted-foreground"/>}
                      </div>
                      <div className="flex-grow overflow-hidden">
                        <p className="text-sm font-medium truncate">{task.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{task.status}</p>
                        {task.status !== 'complete' && task.status !== 'error' && (
                           <Progress value={task.progress} className="h-1.5 mt-1" />
                        )}
                      </div>
                       <p className="text-sm font-mono text-muted-foreground w-12 text-right">{Math.round(task.progress)}%</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
