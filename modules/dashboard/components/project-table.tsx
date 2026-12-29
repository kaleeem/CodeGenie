"use client";

import { format } from "date-fns";
import type { Project } from "../types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Folder,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MarkedToggleButton } from "./marked-toggle";
import TemplateSelectionModal from "./template-selecting-modal";
import { createPlayground } from "../actions";
import {
  StarChart,
  TEMPLATE_CATALOG,
  TemplateMark,
  getTemplateMeta,
  type TemplateId,
} from "@/components/codegenie/brand";
import { cn } from "@/lib/utils";

interface ProjectTableProps {
  projects: Project[];
  onUpdateProject?: (
    id: string,
    data: { title: string; description: string }
  ) => Promise<void>;
  onDeleteProject?: (id: string) => Promise<void>;
  onDuplicateProject?: (id: string) => Promise<void>;
}

interface EditProjectData {
  title: string;
  description: string;
}

export default function ProjectTable({
  projects,
  onUpdateProject,
  onDeleteProject,
  onDuplicateProject,
}: ProjectTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [initialTemplate, setInitialTemplate] = useState<TemplateId | null>(
    null
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editData, setEditData] = useState<EditProjectData>({
    title: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const filteredProjects = projects
    .filter((p) => {
      const isStarred = Boolean(p.Starmark[0]?.isMarked);
      if (favoritesOnly && !isStarred) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${p.title} ${p.template} ${p.description || ""}`
        .toLowerCase()
        .includes(q);
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

  const openNewProjectModal = (template: TemplateId | null = null) => {
    setInitialTemplate(template);
    setNewModalOpen(true);
  };

  const handleCreateSubmit = async (data: {
    title: string;
    template: TemplateId;
    description?: string;
  }) => {
    try {
      const created = await createPlayground(data);
      if (!created?.id) {
        toast.error("Failed to create project");
        return;
      }
      toast.success("Project created");
      setNewModalOpen(false);
      router.push(`/playground/${created.id}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      toast.error("Failed to create project");
    }
  };

  const handleEditClick = (project: Project) => {
    setSelectedProject(project);
    setEditData({
      title: project.title,
      description: project.description || "",
    });
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (project: Project) => {
    setSelectedProject(project);
    setDeleteDialogOpen(true);
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !onUpdateProject || !editData.title.trim()) return;

    setIsLoading(true);
    try {
      await onUpdateProject(selectedProject.id, {
        title: editData.title.trim(),
        description: editData.description,
      });
      setEditDialogOpen(false);
      toast.success("Project updated");
    } catch (error) {
      toast.error("Failed to update project");
      console.error("Error updating project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProject || !onDeleteProject) return;

    setIsLoading(true);
    try {
      await onDeleteProject(selectedProject.id);
      setDeleteDialogOpen(false);
      setSelectedProject(null);
      toast.success("Project deleted");
    } catch (error) {
      toast.error("Failed to delete project");
      console.error("Error deleting project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDuplicateProject = async (project: Project) => {
    if (!onDuplicateProject) return;

    setIsLoading(true);
    try {
      await onDuplicateProject(project.id);
      toast.success("Project duplicated");
    } catch (error) {
      toast.error("Failed to duplicate project");
      console.error("Error duplicating project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyProjectUrl = (projectId: string) => {
    const url = `${window.location.origin}/playground/${projectId}`;
    navigator.clipboard.writeText(url);
    toast.success("Project URL copied");
  };

  return (
    <main className="relative isolate mx-auto max-w-[1112px] px-5 py-9 sm:px-8 sm:py-12">
      <StarChart
        id="workspace-sky"
        className="absolute inset-x-0 top-0 -z-10 h-[200px] w-full opacity-35 [mask-image:linear-gradient(to_right,transparent_42%,black_83%,transparent),linear-gradient(to_bottom,black,transparent)] [mask-composite:intersect]"
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--muted-ink)]">
            Workspace
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-.065em] text-[var(--ink)]">
            Projects
          </h1>
          <p className="mt-3 text-base text-[var(--muted-ink)]">
            Open a project or start with a new template.
          </p>
        </div>

        <Button onClick={() => openNewProjectModal(null)}>
          <Plus className="h-4 w-4" />
          New project
        </Button>
      </div>

      {/* Project list */}
      <section
        aria-label="Project list"
        className="mt-7 rounded-xl border border-[var(--line)] bg-[var(--panel)]"
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] p-3">
          <label className="relative min-w-0 flex-1 sm:max-w-[320px]">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-ink)]" />
            <Input
              type="search"
              placeholder="Search projects…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 pl-9 bg-[var(--base)] border-[var(--line)]"
            />
          </label>

          <Button
            type="button"
            variant={favoritesOnly ? "secondary" : "ghost"}
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((prev) => !prev)}
          >
            <Star
              className={cn("h-4 w-4", favoritesOnly && "fill-current")}
            />
            Favourites
          </Button>
        </div>

        {filteredProjects.length > 0 ? (
          <ul className="divide-y divide-[var(--line)]">
            {filteredProjects.map((project) => {
              const meta = getTemplateMeta(project.template);
              const isMarked = Boolean(project.Starmark[0]?.isMarked);
              return (
                <li
                  key={project.id}
                  className="flex items-center gap-1.5 px-3 py-2.5 sm:gap-3 sm:px-4 hover:bg-[var(--raised)]/35 transition-colors"
                >
                  <Link
                    href={`/playground/${project.id}`}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg"
                  >
                    <TemplateMark template={project.template} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[var(--ink)]">
                        {project.title}
                      </span>
                      <span className="block truncate text-xs text-[var(--muted-ink)]">
                        {meta.name}
                        {project.description ? ` · ${project.description}` : ""}
                      </span>
                    </span>
                  </Link>

                  <span className="hidden text-xs text-[var(--muted-ink)] sm:block shrink-0">
                    {format(new Date(project.updatedAt), "MMM d, yyyy")}
                  </span>

                  <MarkedToggleButton
                    markedForRevision={isMarked}
                    id={project.id}
                    projectTitle={project.title}
                  />

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${project.title}`}
                        className="h-9 w-9 shrink-0"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/playground/${project.id}`}
                          className="flex items-center"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Open
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/playground/${project.id}`}
                          target="_blank"
                          className="flex items-center"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Open in New Tab
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleEditClick(project)}
                      >
                        <Edit3 className="h-4 w-4 mr-2" />
                        Rename / Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={isLoading}
                        onClick={() => handleDuplicateProject(project)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => copyProjectUrl(project.id)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy URL
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDeleteClick(project)}
                        className="text-[var(--brand)] focus:text-[var(--brand)]"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-lg border border-[var(--line)] bg-[var(--base)] text-[var(--muted-ink)]">
              <Folder className="h-5 w-5" />
            </span>
            <h2 className="mt-1 text-base font-semibold text-[var(--ink)]">
              {projects.length > 0
                ? favoritesOnly && !query
                  ? "No favourites yet"
                  : "No matching projects"
                : "No projects yet"}
            </h2>
            <p className="text-sm text-[var(--muted-ink)]">
              {projects.length > 0
                ? "Try a different search or clear your filters."
                : "Create a project to see it in your workspace."}
            </p>
            {projects.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-1"
                onClick={() => {
                  setQuery("");
                  setFavoritesOnly(false);
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => openNewProjectModal(null)}
              >
                Choose a starter
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Quick start templates */}
      <section className="mt-9">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
          Quick start
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-ink)]">
          Choose a template to get straight to the code.
        </p>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_CATALOG.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => openNewProjectModal(template.id)}
              className="flex min-h-16 items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--raised)]"
            >
              <TemplateMark template={template.id} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  {template.name}
                </span>
                <span className="block text-sm text-[var(--muted-ink)]">
                  {template.detail}
                </span>
              </span>
              <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-[var(--muted-ink)]" />
            </button>
          ))}
        </div>
      </section>

      <TemplateSelectionModal
        isOpen={newModalOpen}
        initialTemplate={initialTemplate}
        onClose={() => setNewModalOpen(false)}
        onSubmit={handleCreateSubmit}
      />

      {/* Edit Project Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-2xl border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
          <form onSubmit={handleUpdateProject}>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                Rename project
              </DialogTitle>
              <DialogDescription className="text-sm text-[var(--muted-ink)]">
                Update the project name and description.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Project name</Label>
                <Input
                  id="edit-title"
                  value={editData.title}
                  onChange={(e) =>
                    setEditData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter project name"
                  maxLength={60}
                  autoFocus
                  required
                  className="h-11 bg-[var(--base)] border-[var(--line)]"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editData.description}
                  onChange={(e) =>
                    setEditData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Optional description"
                  rows={3}
                  className="bg-[var(--base)] border-[var(--line)]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditDialogOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !editData.title.trim()}
              >
                {isLoading ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription className="break-words text-[var(--muted-ink)]">
              &ldquo;{selectedProject?.title}&rdquo; and its saved files will be
              permanently removed from your workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isLoading}
              className="border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--raised)]"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProject}
              disabled={isLoading}
              className="bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
            >
              {isLoading ? "Deleting..." : "Delete project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
