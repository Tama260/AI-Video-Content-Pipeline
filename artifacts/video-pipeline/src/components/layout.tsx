import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useListProjects } from "@workspace/api-client-react";
import { Loader2, Plus, Film, Video, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground dark">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative border-l border-border">
        {children}
      </main>
    </div>
  );
}

function Sidebar() {
  const [location] = useLocation();
  const { data: projects, isLoading } = useListProjects();

  return (
    <div className="w-64 flex-shrink-0 flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border justify-between">
        <Link href="/" className="font-bold flex items-center gap-2 text-sidebar-foreground">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <Film className="w-4 h-4" />
          </div>
          Pipeline
        </Link>
      </div>

      <div className="p-4">
        <Button asChild className="w-full justify-start font-medium" variant={location === "/" ? "secondary" : "default"}>
          <Link href="/">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Link>
        </Button>
      </div>

      <div className="px-4 py-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Projects</h3>
      </div>

      <ScrollArea className="flex-1 px-2">
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : projects?.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground text-center">
            No projects yet.
          </div>
        ) : (
          <div className="space-y-1 pb-4">
            {projects?.map((project) => {
              const isActive = location === `/projects/${project._id}`;
              return (
                <Button
                  key={project._id}
                  asChild
                  variant={isActive ? "secondary" : "ghost"}
                  className="w-full justify-start font-normal h-9 px-2 text-sm"
                >
                  <Link href={`/projects/${project._id}`}>
                    <Video className="w-4 h-4 mr-2 flex-shrink-0 opacity-70" />
                    <span className="truncate">{project.topic}</span>
                  </Link>
                </Button>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
