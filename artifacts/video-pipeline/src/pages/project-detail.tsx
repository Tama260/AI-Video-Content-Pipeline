import { useRoute, useLocation } from "wouter";
import { useGetProject, getGetProjectQueryKey, useDeleteProject, getListProjectsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Copy, Trash2, CheckCircle2, Loader2, AlertCircle, Play, FileText, Image as ImageIcon, Search, Hash, PenTool, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const { toast } = useToast();
  return (
    <Button 
      variant="outline" 
      size="sm" 
      className="h-8 text-xs shrink-0"
      onClick={() => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied to clipboard" });
      }}
    >
      <Copy className="w-3 h-3 mr-2" />
      {label || "Copy"}
    </Button>
  );
}

export default function ProjectDetail() {
  const [, params] = useRoute("/projects/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const id = params?.id || "";

  const { data: project, isLoading, isError } = useGetProject(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProjectQueryKey(id),
      refetchInterval: (query) => {
        // Poll every 3 seconds if status is generating
        return query.state.data?.status === "generating" ? 3000 : false;
      }
    }
  });

  const deleteProject = useDeleteProject();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this production package?")) {
      deleteProject.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
          toast({ title: "Project deleted" });
          setLocation("/");
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="flex-1 p-8 h-full flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Project not found</h2>
        <p className="text-muted-foreground mb-6">This project may have been deleted or doesn't exist.</p>
        <Button onClick={() => setLocation("/")}>Go Home</Button>
      </div>
    );
  }

  const isGenerating = project.status === "generating";
  const isFailed = project.status === "failed";

  return (
    <div className="flex flex-col h-full bg-background relative">
      <header className="h-16 border-b border-border flex items-center px-6 justify-between flex-shrink-0 bg-card/30 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4 min-w-0">
          <h1 className="font-bold text-lg truncate">{project.topic}</h1>
          <Badge variant={isGenerating ? "secondary" : isFailed ? "destructive" : "default"} className="uppercase text-[10px] tracking-wider font-semibold">
            {isGenerating && <Loader2 className="w-3 h-3 animate-spin mr-1.5" />}
            {isFailed && <AlertCircle className="w-3 h-3 mr-1.5" />}
            {project.status}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" onClick={handleDelete} className="text-muted-foreground hover:text-destructive shrink-0">
          <Trash2 className="w-4 h-4" />
        </Button>
      </header>

      <ScrollArea className="flex-1 h-[calc(100vh-4rem)]">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-sm">
            <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
              <span className="text-muted-foreground block mb-1">Target Audience</span>
              <span className="font-medium">{project.targetAudience}</span>
            </div>
            <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
              <span className="text-muted-foreground block mb-1">Format</span>
              <span className="font-medium capitalize">{project.contentType}</span>
            </div>
            <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
              <span className="text-muted-foreground block mb-1">Reference</span>
              {project.referenceVideo ? (
                <a href={project.referenceVideo} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline flex items-center gap-1">
                  View Reference <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-muted-foreground italic">None provided</span>
              )}
            </div>
          </div>

          {isGenerating && (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <PenTool className="w-6 h-6 text-primary animate-pulse" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">AI is crafting your package...</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  Generating scripts, visual prompts, and metadata. This usually takes 30-60 seconds.
                </p>
              </div>
            </div>
          )}

          {isFailed && (
            <Alert variant="destructive" className="mb-8">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Generation Failed</AlertTitle>
              <AlertDescription>
                {project.errorMessage || "An unexpected error occurred during generation. Please try creating a new project."}
              </AlertDescription>
            </Alert>
          )}

          {project.status === "completed" && project.videos && project.videos.length > 0 && (
            <Tabs defaultValue={`video-${project.videos[0].videoNumber}`} className="w-full">
              <TabsList className="mb-6 bg-muted/50 p-1 w-full justify-start overflow-x-auto h-auto">
                {project.videos.map((video) => (
                  <TabsTrigger 
                    key={video.videoNumber} 
                    value={`video-${video.videoNumber}`}
                    className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-6 py-2.5"
                  >
                    <Play className="w-4 h-4 mr-2 opacity-50" />
                    Video {video.videoNumber}: {video.title}
                  </TabsTrigger>
                ))}
              </TabsList>

              {project.videos.map((video) => (
                <TabsContent key={video.videoNumber} value={`video-${video.videoNumber}`} className="space-y-8 mt-0 outline-none">
                  
                  {/* Scripts Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {(project.contentType === "tiktok" || project.contentType === "both") && (
                      <div className="flex flex-col border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <FileText className="w-4 h-4 text-primary" />
                            TikTok / Shorts Script
                          </h3>
                          <CopyButton text={video.tiktokScript} />
                        </div>
                        <div className="p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground bg-black/40 flex-1 min-h-[300px]">
                          {video.tiktokScript}
                        </div>
                      </div>
                    )}
                    
                    {(project.contentType === "youtube" || project.contentType === "both") && (
                      <div className="flex flex-col border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <FileText className="w-4 h-4 text-red-500" />
                            YouTube Script
                          </h3>
                          <CopyButton text={video.youtubeScript} />
                        </div>
                        <div className="p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground bg-black/40 flex-1 min-h-[300px]">
                          {video.youtubeScript}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Visuals & Production */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-emerald-400" />
                            Visual Prompts
                          </h3>
                          <CopyButton text={video.visualPrompts?.join("\n\n") || ""} />
                        </div>
                        <div className="p-5 bg-black/40">
                          {video.visualPrompts?.map((prompt, i) => (
                            <div key={i} className="mb-4 last:mb-0 p-3 bg-muted/30 rounded border border-border/50 font-mono text-sm text-foreground/80">
                              <span className="text-primary font-bold mr-2">#{i+1}</span>
                              {prompt}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-blue-400" />
                            Thumbnail Concept
                          </h3>
                          <CopyButton text={video.thumbnailConcept} />
                        </div>
                        <div className="p-5 font-mono text-sm text-muted-foreground bg-black/40">
                          {video.thumbnailConcept}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <Search className="w-4 h-4 text-amber-400" />
                            SEO Metadata
                          </h3>
                          <CopyButton 
                            text={`Title: ${video.seoMetadata?.title}\n\nDescription: ${video.seoMetadata?.description}\n\nTags: ${video.seoMetadata?.tags?.join(", ")}\n\nHashtags: ${video.seoMetadata?.hashtags?.join(" ")}`} 
                          />
                        </div>
                        <div className="p-5 space-y-4 bg-black/40 text-sm">
                          <div>
                            <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold block mb-1">Title</span>
                            <div className="font-medium">{video.seoMetadata?.title}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold block mb-1">Description</span>
                            <div className="text-muted-foreground">{video.seoMetadata?.description}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold block mb-1">Tags</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {video.seoMetadata?.tags?.map(t => (
                                <Badge key={t} variant="outline" className="bg-muted/50 font-normal">{t}</Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold block mb-1">Hashtags</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {video.seoMetadata?.hashtags?.map(h => (
                                <span key={h} className="text-primary font-mono text-xs">{h}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/20">
                          <h3 className="font-semibold flex items-center gap-2">
                            <PenTool className="w-4 h-4 text-purple-400" />
                            Production Notes
                          </h3>
                          <CopyButton text={video.productionNotes} />
                        </div>
                        <div className="p-5 font-mono text-sm text-muted-foreground bg-black/40 whitespace-pre-wrap">
                          {video.productionNotes}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                </TabsContent>
              ))}
            </Tabs>
          )}

        </div>
      </ScrollArea>
    </div>
  );
}
