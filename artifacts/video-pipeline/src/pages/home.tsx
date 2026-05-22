import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProject, getListProjectsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const projectSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters").max(200),
  targetAudience: z.string().min(3, "Target audience must be at least 3 characters").max(100),
  contentType: z.enum(["tiktok", "youtube", "both"]),
  referenceVideo: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createProject = useCreateProject();

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      topic: "",
      targetAudience: "",
      contentType: "both",
      referenceVideo: "",
    },
  });

  const onSubmit = (data: ProjectFormValues) => {
    createProject.mutate({
      data: {
        topic: data.topic,
        targetAudience: data.targetAudience,
        contentType: data.contentType,
        referenceVideo: data.referenceVideo || undefined,
      }
    }, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
        toast({
          title: "Project initialized",
          description: "Starting AI video generation pipeline...",
        });
        setLocation(`/projects/${res.projectId}`);
      },
      onError: () => {
        toast({
          title: "Failed to create project",
          description: "An error occurred while creating the project. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="flex-1 overflow-auto bg-background/50 h-full p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Production Run</h1>
          <p className="text-muted-foreground mt-2">Initialize a new AI-generated video content package.</p>
        </div>

        <Card className="border-border/50 bg-card/50 shadow-md">
          <CardHeader>
            <CardTitle>Content Parameters</CardTitle>
            <CardDescription>Provide details to guide the AI script and asset generation.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic / Subject</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="e.g. The history of mechanical keyboards and why enthusiasts love them" 
                          className="resize-none h-20"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Be specific. This drives the entire production.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="targetAudience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Audience</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Tech-savvy millennials" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Output Format</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a format" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="both">Both (TikTok & YouTube)</SelectItem>
                            <SelectItem value="tiktok">TikTok / Shorts Only</SelectItem>
                            <SelectItem value="youtube">YouTube Long-form Only</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="referenceVideo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Video URL (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://youtube.com/watch?v=..." {...field} />
                      </FormControl>
                      <FormDescription>Provide an existing video URL for style/pacing reference.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full font-bold h-12" 
                  disabled={createProject.isPending}
                >
                  {createProject.isPending ? (
                    <div className="flex items-center">
                      <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin mr-2" />
                      Initializing Pipeline...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Wand2 className="w-5 h-5 mr-2" />
                      Generate Production Package
                    </div>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
