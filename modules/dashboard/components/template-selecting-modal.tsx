"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TEMPLATE_CATALOG,
  TemplateMark,
  type TemplateId,
} from "@/components/codegenie/brand";
import { ArrowRight, Check, Loader2, Search, Zap } from "lucide-react";
import { useEffect, useState } from "react";

type TemplateSelectionModalProps = {
  isOpen: boolean;
  initialTemplate?: TemplateId | null;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    template: TemplateId;
    description?: string;
  }) => Promise<void> | void;
};

const TemplateSelectionModal = ({
  isOpen,
  initialTemplate = null,
  onClose,
  onSubmit,
}: TemplateSelectionModalProps) => {
  const [step, setStep] = useState<"select" | "configure">(
    initialTemplate ? "configure" : "select"
  );
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | null>(
    initialTemplate
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<
    "all" | "frontend" | "backend" | "fullstack"
  >("all");
  const [projectName, setProjectName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialTemplate) {
        setSelectedTemplate(initialTemplate);
        setStep("configure");
      } else {
        setSelectedTemplate(null);
        setStep("select");
      }
      setSearchQuery("");
      setCategory("all");
      setProjectName("");
      setIsSubmitting(false);
    }
  }, [isOpen, initialTemplate]);

  const filteredTemplates = TEMPLATE_CATALOG.filter((template) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      template.name.toLowerCase().includes(q) ||
      template.description.toLowerCase().includes(q) ||
      template.tags.some((tag) => tag.toLowerCase().includes(q));
    const matchesCategory =
      category === "all" || template.category === category;
    return matchesCategory && matchesSearch;
  });

  const activeMeta = TEMPLATE_CATALOG.find((t) => t.id === selectedTemplate);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate || isSubmitting) return;

    const chosen = TEMPLATE_CATALOG.find((t) => t.id === selectedTemplate);
    const trimmedName = projectName.trim();
    if (!trimmedName) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: trimmedName,
        template: selectedTemplate,
        description: chosen?.description,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto rounded-2xl border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]">
        {step === "select" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-semibold tracking-tight">
                New project
              </DialogTitle>
              <DialogDescription className="text-sm text-[var(--muted-ink)]">
                Step 1 of 2 · Choose a starter template
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-ink)]" />
                  <Input
                    placeholder="Search templates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-10 bg-[var(--base)] border-[var(--line)]"
                  />
                </div>

                <Tabs
                  value={category}
                  onValueChange={(value) => setCategory(value as any)}
                >
                  <TabsList className="grid grid-cols-4 bg-[var(--raised)] h-10">
                    <TabsTrigger value="all" className="text-xs">
                      All
                    </TabsTrigger>
                    <TabsTrigger value="frontend" className="text-xs">
                      Frontend
                    </TabsTrigger>
                    <TabsTrigger value="backend" className="text-xs">
                      Backend
                    </TabsTrigger>
                    <TabsTrigger value="fullstack" className="text-xs">
                      Fullstack
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredTemplates.length > 0 ? (
                  filteredTemplates.map((template) => {
                    const isSelected = selectedTemplate === template.id;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                          isSelected
                            ? "border-[var(--muted-ink)] bg-[var(--raised)]"
                            : "border-[var(--line)] bg-[var(--base)]/40 hover:bg-[var(--raised)]/70"
                        }`}
                      >
                        <TemplateMark template={template.id} />
                        <div className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[var(--ink)]">
                            {template.name}
                          </span>
                          <span className="block truncate text-xs text-[var(--muted-ink)]">
                            {template.detail}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-[var(--ink)]" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="col-span-2 py-8 text-center text-sm text-[var(--muted-ink)]">
                    No templates match your search.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between gap-2 pt-3 border-t border-[var(--line)]">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={!selectedTemplate}
                onClick={() => selectedTemplate && setStep("configure")}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={handleCreateProject}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-semibold tracking-tight">
                New project
              </DialogTitle>
              <DialogDescription className="text-sm text-[var(--muted-ink)]">
                Step 2 of 2 · Name your {activeMeta?.name || "project"}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-5 py-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="project-name" className="text-sm font-semibold">
                  Project name
                </Label>
                <Input
                  id="project-name"
                  placeholder="my-first-project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  maxLength={60}
                  autoFocus
                  required
                  className="h-11 bg-[var(--base)] border-[var(--line)]"
                />
              </div>

              {activeMeta && (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--base)]/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <TemplateMark template={activeMeta.id} />
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {activeMeta.name}
                      </p>
                      <p className="text-xs text-[var(--muted-ink)]">
                        {activeMeta.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeMeta.features.map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--panel)] px-2 py-0.5 text-xs text-[var(--muted-ink)]"
                      >
                        <Zap className="h-3 w-3 text-[var(--brand)]" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between gap-2 pt-3 border-t border-[var(--line)]">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() =>
                  initialTemplate ? onClose() : setStep("select")
                }
              >
                {initialTemplate ? "Cancel" : "Back"}
              </Button>
              <Button
                type="submit"
                disabled={!projectName.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create project
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TemplateSelectionModal;
