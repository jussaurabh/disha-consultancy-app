"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { Switch } from "@/components/ui/switch";

export type FilterBarSide = "left" | "right";

export interface FilterBarProps {
  /** Content rendered on the left side (search, selects, etc.) */
  left?: React.ReactNode;
  /** Content rendered on the right side (switches, actions, etc.) */
  right?: React.ReactNode;
  /** Additional class names */
  className?: string;
  /** Optional title for accessibility */
  "aria-label"?: string;
}

export function FilterBar({
  left,
  right,
  className,
  "aria-label": ariaLabel = "Filter bar",
}: FilterBarProps): React.JSX.Element {
  return (
    <div
      data-slot="filter-bar"
      role="search"
      aria-label={ariaLabel}
      className={cn("flex w-full items-center gap-3 mb-4", className)}
    >
      <div
        data-slot="filter-bar-left"
        className="flex flex-1 items-center gap-2 min-w-0"
      >
        {left}
      </div>
      <div
        data-slot="filter-bar-right"
        className="flex items-center gap-2 shrink-0"
      >
        {right}
      </div>
    </div>
  );
}

/**
 * SearchInput - A styled search input for use in FilterBar
 */
export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  /** Placeholder text */
  placeholder?: string;
  /** Current search value */
  value?: string;
  /** Callback when search value changes */
  onChange?: (value: string) => void;
  /** Width of the search input */
  width?: string;
}

export function SearchInput({
  placeholder = "Search…",
  value = "",
  onChange,
  width = "w-[280px]",
  className,
  ...props
}: SearchInputProps): React.JSX.Element {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div
      data-slot="filter-bar-search"
      className={cn(
        "flex h-10 shrink-0 items-center gap-2 rounded-md border border-line bg-surface px-3",
        width,
      )}
    >
      <svg
        className="size-3.5 shrink-0 text-muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="h-full w-full bg-transparent text-[13px] leading-4 text-ink outline-none placeholder:text-muted"
        {...props}
      />
    </div>
  );
}

/**
 * FilterSelect - A wrapper around SearchableDropdown for use in FilterBar
 * Supports controlled mode with value/onValueChange
 */
export interface FilterSelectProps {
  /** Select options */
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  /** Currently selected value (controlled) */
  value?: string;
  /** Callback when value changes */
  onValueChange?: (value: string) => void;
  /** Placeholder text when nothing selected */
  placeholder?: string;
  /** Width of the select (e.g., "w-[170px]") */
  width?: string;
  /** Show accent dot before label in trigger */
  hasDot?: boolean;
  /** Disabled state */
  disabled?: boolean;
}

export function FilterSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select…",
  width = "w-[170px]",
  hasDot = false,
  disabled = false,
}: FilterSelectProps): React.JSX.Element {
  const selectedOption = options.find((o) => o.value === value);

  return (
    <div className={cn("shrink-0", width)}>
      <SearchableDropdown
        options={options}
        value={value}
        onValueChange={onValueChange}
        placeholder={placeholder}
        searchPlaceholder={`Search ${placeholder.toLowerCase().replace("…", "").replace("…", "")}…`}
        disabled={disabled}
        defaultOption={value ? selectedOption : undefined}
        leadingIcon={
          hasDot ? (
            <span
              className="flex size-2 shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
          ) : undefined
        }
      />
    </div>
  );
}

/**
 * FilterSwitch - A switch component for use in FilterBar
 */
export interface FilterSwitchProps {
  /** Switch label */
  label: string;
  /** Current checked state */
  checked?: boolean;
  /** Callback when checked state changes */
  onCheckedChange?: (checked: boolean) => void;
  /** Disabled state */
  disabled?: boolean;
}

export function FilterSwitch({
  label,
  checked = false,
  onCheckedChange,
  disabled = false,
}: FilterSwitchProps): React.JSX.Element {
  return (
    <label
      data-slot="filter-bar-switch"
      className="flex items-center gap-2 text-[13px] leading-4 font-medium text-ink cursor-pointer"
    >
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        size="default"
      />
      {label}
    </label>
  );
}

/**
 * FilterDivider - A visual divider for FilterBar
 */
export function FilterDivider(): React.JSX.Element {
  return (
    <div data-slot="filter-bar-divider" className="h-6 w-px bg-line shrink-0" />
  );
}
