"use client";

import { useId, useState } from "react";
import { Check, Pencil, Sparkles, UserRound, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { SuggestedField } from "@/lib/types";
import { cn } from "@/lib/utils";

type SuggestionFieldProps = {
  label: string;
  field: SuggestedField<string>;
  options?: readonly string[];
  multiline?: boolean;
  placeholder?: string;
  onChange: (value: string) => void;
  onUseAi: () => void;
  onUseMine: () => void;
};

export function SuggestionField({
  label,
  field,
  options,
  multiline,
  placeholder,
  onChange,
  onUseAi,
  onUseMine,
}: SuggestionFieldProps) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [draftValue, setDraftValue] = useState(field.value);

  const startEditing = () => {
    setDraftValue(field.value);
    setEditing(true);
  };

  const saveEdit = () => {
    onChange(draftValue);
    setEditing(false);
  };

  const handleSelect = (value: string) => {
    onChange(value);
    setEditing(false);
  };

  const hasValue = Boolean(field.value);
  const showUseAi = Boolean(field.aiValue) && field.aiValue !== field.value;
  const showUseMine = Boolean(field.userValue) && field.userValue !== field.value;

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-xs font-medium text-foreground/90">{label}</p>
        <Badge
          variant="outline"
          className={cn(
            "gap-1 text-[10px] font-medium",
            field.source === "ai"
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-white/10 text-muted-foreground"
          )}
        >
          {field.source === "ai" ? (
            <Sparkles className="h-3 w-3" />
          ) : (
            <UserRound className="h-3 w-3" />
          )}
          {field.source === "ai" ? "AI-filled" : field.edited ? "Edited by you" : "From you"}
        </Badge>
        {field.edited && field.source === "ai" && (
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            Edited
          </Badge>
        )}
      </div>

      {editing ? (
        <div className="space-y-2">
          {options ? (
            <Select value={draftValue || undefined} onValueChange={handleSelect}>
              <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder={placeholder ?? `Choose ${label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : multiline ? (
            <Textarea
              id={id}
              value={draftValue}
              placeholder={placeholder}
              onChange={(event) => setDraftValue(event.target.value)}
              rows={3}
            />
          ) : (
            <Input
              id={id}
              value={draftValue}
              placeholder={placeholder}
              onChange={(event) => setDraftValue(event.target.value)}
            />
          )}
          {!options && (
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={saveEdit} className="gap-1">
                <Check className="h-3.5 w-3.5" />
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setEditing(false)}
                className="gap-1"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </Button>
            </div>
          )}
        </div>
      ) : (
        <p
          className={cn(
            "whitespace-pre-wrap text-sm leading-relaxed",
            hasValue ? "text-foreground/90" : "italic text-muted-foreground/60"
          )}
        >
          {hasValue ? field.value : "Not provided — staff will triage"}
        </p>
      )}

      {field.reason && !editing && (
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground/70">
          {field.reason}
        </p>
      )}

      {!editing && (showUseAi || showUseMine) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {showUseAi && (
            <Button type="button" size="sm" variant="secondary" onClick={onUseAi}>
              Use AI suggestion
            </Button>
          )}
          {showUseMine && (
            <Button type="button" size="sm" variant="ghost" onClick={onUseMine}>
              Keep mine
            </Button>
          )}
        </div>
      )}

      {!editing && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={startEditing}
          className="mt-1 gap-1 text-primary hover:text-primary"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
      )}
    </div>
  );
}
