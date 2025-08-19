
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useMediaState } from "@/hooks/use-media-state";
import { CheckCircle2, File, FolderUp, RefreshCcw, UploadCloud, XCircle } from "lucide-react";
import type { MediaFile, UploadTask } from "@/types";

async function generateVideoThumbnail(
  file: File,
  onProgress: (progress: number) => void
): Promise<{ thumbnailUrl: string; resolution: string; duration: number }> {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.src = URL.createObjectURL(file);

        let thumbnailCaptured = false;

        video.onloadeddata = () => {
            onProgress(30);
            setTimeout(() => {
                if (!thumbnailCaptured) {
                    video.currentTime = Math.min(1, video.duration / 2);
                }
            }, 200);
        };

        video.onseeked = () => {
            if (thumbnailCaptured) return;
            thumbnailCaptured = true;
            onProgress(70);
            
            const canvas = document.createElement('canvas');
            const resolution = `${video.videoWidth}x${video.videoHeight}`;

            if (video.videoWidth === 0 || video.videoHeight === 0) {
                 resolve({ 
                    thumbnailUrl: '', 
                    resolution: 'N/A',
                    duration: video.duration || 0
                 });
                 URL.revokeObjectURL(video.src);
                 return;
            }

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                onProgress(90);
                resolve({
                    thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8), 
                    resolution,
                    duration: video.duration
                });
            } else {
                 resolve({ 
                    thumbnailUrl: '',
                    resolution: 'N/A',
                    duration: video.duration || 0
                 });
            }
            URL.revokeObjectURL(video.src);
            onProgress(100);
        };

        video.onerror = (e) => {
            console.error("Video processing error:", e);
            reject(new Error("Error processing video file."));
            URL.revokeObjectURL(video.src);
        };
    });
}


export default function UploadsPage() {
    const { setMediaFiles, uploadTasks, setUploadTasks } = useMediaState();
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const folderInputRef = React.useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;
        await processFiles(Array.from(files));
         if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
         if (folderInputRef.current) {
            folderInputRef.current.value = "";
        }
    };
  
    const processFiles = async (files: File[]) => {
        if (files.length === 0) return;
        
        const initialTasks: UploadTask[] = files.map(file => ({
          id: `upload-${file.name}-${Date.now()}`,
          name: file.name,
          progress: 0,
          status: 'starting'
        }));

        setUploadTasks(prev => [...initialTasks, ...prev]);

        let successfulUploads = 0;
        
        for (const task of initialTasks) {
          const file = files.find(f => f.name === task.name);
          if (!file) continue;

          try {
            const updateProgress = (progress: number, status?: UploadTask['status']) => {
              setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress, status: status || t.status } : t));
            };
            
            updateProgress(5, 'analyzing');

            let fileType: MediaFile['type'] = 'document';
            let thumbnailUrl = '';
            let resolution;
            let duration;

            if (file.type.startsWith('video')) {
                fileType = 'video';
                updateProgress(10, 'processing thumbnail');
                const videoData = await generateVideoThumbnail(file, (p) => updateProgress(10 + (p * 0.8)));
                thumbnailUrl = videoData.thumbnailUrl;
                resolution = videoData.resolution;
                duration = videoData.duration;
            } else if (file.type.startsWith('audio')) {
                fileType = 'audio';
                updateProgress(100, 'complete');
            } else if (file.type.startsWith('image')) {
                fileType = 'image';
                thumbnailUrl = await new Promise(resolve => {
                    const reader = new FileReader();
                    reader.onload = e => resolve(e.target?.result as string);
                    reader.readAsDataURL(file);
                });
                updateProgress(100, 'complete');
            } else if (file.name.match(/\.(zip|rar|7z|tar)$/i)) {
                fileType = 'archive';
                updateProgress(100, 'complete');
            } else {
                 fileType = 'document';
                 updateProgress(100, 'complete');
            }
            
            const newMedia: MediaFile = {
                id: `local-${Date.now()}-${file.name}`,
                type: fileType,
                title: file.name,
                url: URL.createObjectURL(file),
                isLocal: true,
                thumbnailUrl: thumbnailUrl,
                category: 'Uncategorized',
                tags: ['new', 'local'],
                isFavorite: false,
                rating: 0,
                metadata: {
                  size: file.size,
                  createdAt: new Date().toISOString(),
                  resolution,
                  duration
                },
            };
            updateProgress(100, 'complete');
            setMediaFiles(prev => [newMedia, ...prev]);
            successfulUploads++;
          } catch (error) {
            console.error("File processing failed:", error);
            setUploadTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress: 100, status: 'error' } : t));
          }
        }
    }

    const inProgressTasks = uploadTasks.filter(t => t.status !== 'complete' && t.status !== 'error').length;
    const completedTasks = uploadTasks.filter(t => t.status === 'complete' || t.status === 'error').length;

    return (
        <div className="h-full flex flex-col">
             <div className="h-16 flex flex-row items-center justify-between border-b px-4 lg:px-6 bg-card sticky top-0 z-10">
                <h1 className="text-xl font-headline font-semibold tracking-tight">Manage Uploads</h1>
            </div>
            <div className="flex-grow p-4 lg:p-6 bg-background/50">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>New Upload</CardTitle>
                                <CardDescription>Select files or folders from your computer to add to your library.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Button className="w-full" onClick={() => fileInputRef.current?.click()}>
                                    <UploadCloud className="w-4 h-4 mr-2"/>
                                    Upload Files
                                </Button>
                                <Button variant="secondary" className="w-full" onClick={() => folderInputRef.current?.click()}>
                                    <FolderUp className="w-4 h-4 mr-2"/>
                                    Upload Folder
                                </Button>
                                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple />
                                <input type="file" ref={folderInputRef} onChange={handleFileUpload} className="hidden" multiple
                                    // @ts-ignore
                                    webkitdirectory="" mozdirectory=""
                                />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>Options</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                 <div className="flex items-center space-x-2">
                                    <Checkbox id="gen-thumbnails" defaultChecked disabled/>
                                    <Label htmlFor="gen-thumbnails" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                      Generate video thumbnails
                                    </Label>
                                </div>
                                <Button variant="outline" className="w-full" disabled>
                                    <RefreshCcw className="w-4 h-4 mr-2"/>
                                    Rescan All Local Files
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Upload Queue</CardTitle>
                                <CardDescription>
                                    {inProgressTasks > 0 ? `${inProgressTasks} file(s) currently uploading.` : `All uploads are complete.`}
                                    {completedTasks > 0 && ` ${completedTasks} file(s) processed.`}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-96 border rounded-md">
                                    {uploadTasks.length === 0 ? (
                                        <div className="flex items-center justify-center h-full text-muted-foreground">
                                            <p>No active uploads.</p>
                                        </div>
                                    ) : (
                                        <div className="p-2">
                                        {uploadTasks.map(task => (
                                            <div key={task.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50">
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
                                    )}
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
