"use client";

import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import type React from "react";
import { useState, useEffect, forwardRef } from "react";
import { toast } from "sonner";
import { toggleStarMarked } from "../actions";
import { cn } from "@/lib/utils";

interface MarkedToggleButtonProps
  extends React.ComponentPropsWithoutRef<typeof Button> {
  markedForRevision: boolean;
  id: string;
  projectTitle?: string;
}

export const MarkedToggleButton = forwardRef<
  HTMLButtonElement,
  MarkedToggleButtonProps
>(
  (
    {
      markedForRevision,
      id,
      projectTitle = "project",
      onClick,
      className,
      ...props
    },
    ref
  ) => {
    const [isMarked, setIsMarked] = useState(markedForRevision);

    useEffect(() => {
      setIsMarked(markedForRevision);
    }, [markedForRevision]);

    const handleToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);

      const newMarkedState = !isMarked;
      setIsMarked(newMarkedState);

      try {
        const res = await toggleStarMarked(id, newMarkedState);
        if (!res.success) {
          setIsMarked(!newMarkedState);
          toast.error(res.error || "Failed to update favourite");
          return;
        }
        toast.success(
          newMarkedState ? "Added to favourites" : "Removed from favourites"
        );
      } catch (error) {
        console.error("Failed to toggle favourite:", error);
        setIsMarked(!newMarkedState);
        toast.error("Failed to update favourite");
      }
    };

    return (
      <Button
        ref={ref}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={
          isMarked
            ? `Remove ${projectTitle} from favourites`
            : `Add ${projectTitle} to favourites`
        }
        aria-pressed={isMarked}
        title={isMarked ? "Remove from favourites" : "Add to favourites"}
        className={cn(
          "h-9 w-9 shrink-0",
          isMarked && "text-[#d7c59b] hover:text-[#d7c59b]",
          className
        )}
        onClick={handleToggle}
        {...props}
      >
        <Star
          className={cn("h-4 w-4", isMarked && "fill-current")}
        />
      </Button>
    );
  }
);

MarkedToggleButton.displayName = "MarkedToggleButton";
