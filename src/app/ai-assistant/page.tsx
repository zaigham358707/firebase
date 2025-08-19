
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useMediaState } from "@/hooks/use-media-state";
import { useToast } from "@/hooks/use-toast";
import { Bot, Sparkles, Wand2 } from "lucide-react";
import * as React from "react";

const categorizationStrategies = [
    {
        name: "Content-Based",
        description: "Analyzes file titles to group similar content, like 'Vacation' or 'Project X'.",
        prompt: "Based on the file title '{title}', what is the primary subject or event? Use a short, one-or-two-word category name.",
    },
    {
        name: "By File Type",
        description: "Simply categorizes files by their type (e.g., 'Video', 'Image').",
        prompt: "The file type is '{type}'. Use this as the category name.",
    },
    {
        name: "By Date (Year)",
        description: "Groups media based on the year it was created.",
        prompt: "The file was created on '{date}'. What year is this? Use only the year as the category.",
    }
]

export default function AiAssistantPage() {
    const { mediaFiles, setMediaFiles } = useMediaState();
    const { toast } = useToast();
    const [customPrompt, setCustomPrompt] = React.useState("Based on the file title '{title}', suggest a single, concise category for this file.");
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [processedCount, setProcessedCount] = React.useState(0);

    const uncategorizedFiles = React.useMemo(() => {
        return mediaFiles.filter(f => f.category === 'Uncategorized');
    }, [mediaFiles]);

    const handleRunCategorization = async (promptTemplate: string) => {
        if (uncategorizedFiles.length === 0) {
            toast({
                title: "No Files to Process",
                description: "All your media files have already been categorized.",
            });
            return;
        }

        setIsProcessing(true);
        setProgress(0);
        setProcessedCount(0);
        let count = 0;

        const updatedMediaFiles = [...mediaFiles];
        const newCategories = new Set(mediaFiles.map(f => f.category).filter(c => c !== 'Uncategorized'));

        for (const file of uncategorizedFiles) {
            // This is a placeholder for the AI call.
            // In a real app, you would replace this with an actual API call to your Genkit flow.
            const newCategory = await new Promise<string>(resolve => {
                setTimeout(() => {
                    const filledPrompt = promptTemplate
                        .replace('{title}', file.title)
                        .replace('{type}', file.type)
                        .replace('{date}', new Date(file.metadata.createdAt).getFullYear().toString());
                    
                    // Simple mock logic
                    if (filledPrompt.includes("year")) {
                        resolve(new Date(file.metadata.createdAt).getFullYear().toString());
                    } else if (filledPrompt.includes("type")) {
                        resolve(file.type.charAt(0).toUpperCase() + file.type.slice(1));
                    } else {
                        const titleWords = file.title.split(/[\s\.\-_]+/);
                        const commonKeywords: { [key: string]: string } = {
                            'vacation': 'Vacation', 'trip': 'Travel', 'project': 'Projects', 'work': 'Work',
                            'cat': 'Animals', 'dog': 'Animals', 'food': 'Food', 'recipe': 'Food',
                        };
                        for (const word of titleWords) {
                            if (commonKeywords[word.toLowerCase()]) {
                                resolve(commonKeywords[word.toLowerCase()]);
                                return;
                            }
                        }
                        resolve(titleWords[0] || "General");
                    }
                }, 50); // Simulate network delay
            });

            const fileIndex = updatedMediaFiles.findIndex(f => f.id === file.id);
            if (fileIndex !== -1) {
                updatedMediaFiles[fileIndex] = { ...updatedMediaFiles[fileIndex], category: newCategory };
                newCategories.add(newCategory);
            }

            count++;
            setProcessedCount(count);
            setProgress((count / uncategorizedFiles.length) * 100);
        }

        setMediaFiles(updatedMediaFiles);
        setIsProcessing(false);
        toast({
            title: "AI Categorization Complete",
            description: `Processed ${uncategorizedFiles.length} files. Found ${newCategories.size} unique categories.`,
        });
    };


    return (
        <div className="h-full flex flex-col">
            <div className="h-16 flex flex-row items-center justify-between border-b px-4 lg:px-6 bg-card sticky top-0 z-10">
                <h1 className="text-xl font-headline font-semibold tracking-tight">AI Assistant</h1>
            </div>
             <div className="flex-grow p-4 lg:p-6 bg-background/50">
                <div className="max-w-4xl mx-auto space-y-8">
                    <Card className="bg-gradient-to-br from-primary/10 to-transparent">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Bot className="text-primary"/> AI-Powered Categorization</CardTitle>
                            <CardDescription>
                                Let AI automatically organize your uncategorized files. Choose a pre-defined strategy or write your own custom prompt. 
                                There are currently <strong>{uncategorizedFiles.length}</strong> uncategorized files in your library.
                            </CardDescription>
                        </CardHeader>
                        {isProcessing && (
                             <CardContent>
                                <Label>Processing...</Label>
                                <Progress value={progress} className="w-full mt-2" />
                                <p className="text-sm text-muted-foreground mt-1 text-center">{processedCount} / {uncategorizedFiles.length} files processed</p>
                            </CardContent>
                        )}
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {categorizationStrategies.map(strategy => (
                            <Card key={strategy.name} className="flex flex-col">
                                <CardHeader>
                                    <CardTitle className="text-lg">{strategy.name}</CardTitle>
                                    <CardDescription>{strategy.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="mt-auto">
                                    <Button className="w-full" onClick={() => handleRunCategorization(strategy.prompt)} disabled={isProcessing}>
                                        <Sparkles className="w-4 h-4 mr-2"/>
                                        Run
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                     <Card>
                        <CardHeader>
                            <CardTitle>Custom Prompt</CardTitle>
                            <CardDescription>
                                Write your own instructions for the AI. Use placeholders like <strong>{`{title}`}</strong>, <strong>{`{type}`}</strong>, or <strong>{`{date}`}</strong> to insert file metadata into your prompt.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea
                                placeholder="Enter your custom prompt here..."
                                value={customPrompt}
                                onChange={(e) => setCustomPrompt(e.target.value)}
                                className="h-32 font-mono text-sm"
                                disabled={isProcessing}
                            />
                             <Button className="w-full" onClick={() => handleRunCategorization(customPrompt)} disabled={isProcessing}>
                                <Wand2 className="w-4 h-4 mr-2"/>
                                Run Custom Prompt
                            </Button>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    );
}
