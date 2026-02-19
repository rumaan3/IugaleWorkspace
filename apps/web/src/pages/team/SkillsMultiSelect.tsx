import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_SKILL_OPTIONS = [
  "SEO",
  "Content Writing",
  "Meta Ads",
  "Google Ads",
  "Performance Marketing",
  "Graphic Design",
  "Video Editing",
  "React",
  "Node.js",
  "WordPress",
  "Project Management",
  "Client Communication",
  "Analytics",
];

interface SkillsMultiSelectProps {
  value: string[];
  onChange: (next: string[]) => void;
  options?: string[];
  placeholder?: string;
}

export function SkillsMultiSelect({
  value,
  onChange,
  options = DEFAULT_SKILL_OPTIONS,
  placeholder = "Select skills",
}: SkillsMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const mergedOptions = useMemo(() => {
    return Array.from(new Set([...options, ...value])).sort((a, b) => a.localeCompare(b));
  }, [options, value]);

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const toggleSkill = (skill: string) => {
    if (value.includes(skill)) {
      onChange(value.filter((entry) => entry !== skill));
      return;
    }
    onChange([...value, skill]);
  };

  const summary = value.length === 0
    ? placeholder
    : value.length <= 2
      ? value.join(", ")
      : `${value.slice(0, 2).join(", ")} +${value.length - 2}`;

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-left text-sm",
          value.length === 0 ? "text-muted-foreground" : "text-foreground",
        )}
      >
        <span className="truncate">{summary}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute z-20 mt-2 w-full rounded-md border bg-popover p-2 shadow-md">
          <div className="max-h-56 space-y-1 overflow-y-auto">
            {mergedOptions.map((skill) => {
              const isSelected = value.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted"
                >
                  <input type="checkbox" checked={isSelected} readOnly className="h-4 w-4" />
                  <span className="truncate">{skill}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t pt-2">
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-primary"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
