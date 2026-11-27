"use client";

import * as React from "react";
import { CalendarIcon, ChevronDownIcon } from "lucide-react";
import type { DateRange, Locale } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * Spec: trigger = the 42 field shell (radius 10 · surface fill · line border ·
 * 16px calendar icon leads · value 14/18 · 14px chevron trails muted) · panel
 * 8px under the trigger · 288 wide · radius 14 · padding 12 · caption row 28
 * with both nav chevrons trailing right · cells 36×34 · radius 6 · day grid
 * Inter 13 · weekdays 11px uppercase muted · today = copper ring · selected =
 * accent fill · typed values preview soft with an accent ring · range
 * endpoints solid, interior tinted. Time and natural-language pickers are
 * separate primitives.
 *
 * trigger="field" is the "Single date" button trigger · trigger="input" is the
 * typeable "Input" field (dd/mm/yyyy, previews in the grid before Enter
 * commits). "Date of birth" = captionLayout="dropdown" + disableFuture.
 */

/** Panel shell — 288 wide · radius 14 · padding 12 · board shadow. */
export const datePickerPanelClasses =
  "gap-1.5 rounded-xl border border-line bg-surface p-3 ring-0 shadow-[0_16px_40px_#201E1924] dark:shadow-[0_16px_40px_#00000073]";

/** Field shell shared by both triggers — 42 tall · radius 10 · Inter 14/18. */
const datePickerFieldClasses =
  "h-10.5 rounded-lg border border-line bg-surface font-body text-sm leading-[18px] text-foreground transition-[color,border-color,box-shadow] duration-150";

/** Typed-date preview cell — soft accent fill · accent ring; commit renders solid. */
export const datePickerPreviewClassNames = {
  preview:
    "bg-accent text-accent-foreground ring-[1.5px] ring-inset ring-primary/50",
} as const;

/**
 * Calendar settings that realize the board inside the panel — cell 34 ·
 * radius 6 · caption row 28 · copper today ring. Reuse for static demos.
 */
export const datePickerCalendarProps = {
  showOutsideDays: false,
  className:
    "p-0 [--cell-size:--spacing(8.5)] [--cell-radius:var(--radius-sm)]",
  classNames: {
    month: "gap-1.5",
    nav: "inset-x-auto right-0 w-auto justify-end gap-0.5",
    button_previous: "size-7 not-disabled:hover:bg-surface-pressed",
    button_next: "size-7 not-disabled:hover:bg-surface-pressed",
    month_caption: "h-7 justify-start px-0",
    dropdowns: "h-7 justify-start gap-1",
    caption_label: "text-sm font-semibold leading-[18px] text-foreground",
    month_grid:
      "border-separate border-spacing-x-0 border-spacing-y-0.5",
    weekday:
      "h-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted leading-tight",
    day: "aspect-auto h-8.5",
    day_button:
      "aspect-auto min-h-8.5 w-full rounded-(--cell-radius) text-[13px] text-foreground aria-disabled:text-muted-foreground/60",
    today:
      "bg-transparent text-foreground font-normal ring-[1.5px] ring-inset ring-copper data-[selected=true]:rounded-(--cell-radius) data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:ring-0",
  },
} as const;

/** d MMM yyyy — "27 Nov 2026" · Arabic locales stay Gregorian, like the board trigger. */
function formatDate(date: Date, locale?: string) {
  return date.toLocaleDateString(locale ?? "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    calendar: "gregory",
  });
}

/** Same-month ranges compact — "03 - 14 Nov 2026". */
function formatRange(range: DateRange | undefined, locale?: string) {
  if (!range?.from) {
    return "";
  }
  if (!range.to) {
    return formatDate(range.from, locale);
  }
  const sameMonth =
    range.from.getFullYear() === range.to.getFullYear() &&
    range.from.getMonth() === range.to.getMonth();
  const to = formatDate(range.to, locale);
  return sameMonth
    ? `${String(range.from.getDate()).padStart(2, "0")} - ${to}`
    : `${formatDate(range.from, locale)} - ${to}`;
}

/** dd/mm/yyyy — the Input board's language for committed values. */
function formatNumericDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    calendar: "gregory",
  });
}

/**
 * dd/mm/yyyy mask — separators appear while typing forward ("12/" → "12/11/")
 * and dissolve while deleting, so backspace never gets stuck on a slash.
 */
function maskDateInput(raw: string, appending: boolean): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (!appending) {
    return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)]
      .filter(Boolean)
      .join("/");
  }
  let out = digits.slice(0, 2);
  if (digits.length >= 2) {
    out += "/";
  }
  if (digits.length > 2) {
    out += digits.slice(2, 4);
  }
  if (digits.length >= 4) {
    out += "/";
  }
  if (digits.length > 4) {
    out += digits.slice(4, 8);
  }
  return out;
}

/** Caret position just after the n-th digit of the masked value (past its separator). */
function caretInMasked(masked: string, digitCount: number): number {
  if (digitCount <= 0) {
    return 0;
  }
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/\d/.test(masked[i]!)) {
      seen += 1;
      if (seen === digitCount) {
        let end = i + 1;
        while (end < masked.length && masked[end] === "/") {
          end += 1;
        }
        return end;
      }
    }
  }
  return masked.length;
}

/** dd/mm/yyyy per the "Input" board · falls back to d MMM yyyy parsing. */
function parseDate(input: string): Date | undefined {
  const match = input.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year =
      match[3].length <= 2 ? 2000 + Number(match[3]) : Number(match[3]);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
      ? date
      : undefined;
  }
  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function DatePickerInput({
  trigger = "field",
  mode = "single",
  numberOfMonths = 1,
  captionLayout = "label",
  disableFuture = false,
  defaultDate,
  defaultRange,
  defaultValue = "",
  locale,
  dir,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** "field" = the Single-date button trigger · "input" = the typeable Input field. */
  trigger?: "field" | "input";
  /** single = one day, one click · range = start/end, endpoints solid. */
  mode?: "single" | "range";
  numberOfMonths?: number;
  /** dropdown = month/year dropdowns in the caption (Date of birth). */
  captionLayout?: "label" | "dropdown";
  /** Future dates never offered — the Date-of-birth board behavior. */
  disableFuture?: boolean;
  /** Initial selected date (single). */
  defaultDate?: Date;
  /** Initial selected range (range). */
  defaultRange?: DateRange;
  /** Initial typed value (input trigger), parsed as dd/mm/yyyy. */
  defaultValue?: string;
  /** Display locale — ar-SA renders the RTL board strings. */
  locale?: Partial<Locale>;
}) {
  const formatLocale = locale?.code;
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(
    mode === "single" ? defaultDate : undefined,
  );
  const [range, setRange] = React.useState<DateRange | undefined>(
    mode === "range" ? defaultRange : undefined,
  );
  const [typed, setTyped] = React.useState(defaultValue);
  const [preview, setPreview] = React.useState<Date | undefined>(() =>
    defaultValue ? parseDate(defaultValue) : undefined,
  );
  const [month, setMonth] = React.useState<Date | undefined>(
    defaultDate ??
      defaultRange?.from ??
      (defaultValue ? parseDate(defaultValue) : undefined),
  );
  // Digit count of the last input value — tells the mask apart typing from deleting.
  const lastDigitsRef = React.useRef((defaultValue.match(/\d/g) ?? []).length);

  const value =
    trigger === "input"
      ? typed
      : mode === "range"
        ? formatRange(range, formatLocale)
        : date
          ? formatDate(date, formatLocale)
          : "";
  const placeholder = mode === "range" ? "Select range" : "Select date";

  const handleSingleSelect = (selected: Date | undefined) => {
    setDate(selected);
    if (trigger === "input") {
      const text = selected ? formatNumericDate(selected) : "";
      setTyped(text);
      lastDigitsRef.current = (text.match(/\d/g) ?? []).length;
    }
    setPreview(undefined);
    setOpen(false);
  };

  const handleRangeSelect = (selected: DateRange | undefined) => {
    setRange(selected);
    if (selected?.from && selected?.to) {
      setOpen(false);
    }
  };

  const disabled = disableFuture ? { after: new Date() } : undefined;

  const panel = (
    <Calendar
      {...datePickerCalendarProps}
      numberOfMonths={numberOfMonths}
      captionLayout={captionLayout}
      locale={locale}
      dir={dir}
      disabled={disabled}
      month={month}
      onMonthChange={setMonth}
      modifiers={preview ? { preview } : undefined}
      modifiersClassNames={datePickerPreviewClassNames}
      {...(mode === "range"
        ? {
            mode: "range" as const,
            selected: range,
            onSelect: handleRangeSelect,
          }
        : {
            mode: "single" as const,
            selected: date,
            onSelect: handleSingleSelect,
          })}
    />
  );

  const panelContent = (
    <PopoverContent
      align="start"
      sideOffset={8}
      className={cn(
        datePickerPanelClasses,
        numberOfMonths > 1 ? "w-auto" : "w-72",
      )}
    >
      {panel}
    </PopoverContent>
  );

  return (
    <div
      data-slot="date-picker"
      dir={dir}
      className={cn("w-72", className)}
      {...props}
    >
      {trigger === "input" ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <InputGroup
              dir={dir}
              className={cn(
                datePickerFieldClasses,
                "caret-accent",
                "has-[[data-slot=input-group-control]:focus-visible]:border-[1.5px] has-[[data-slot=input-group-control]:focus-visible]:border-primary has-[[data-slot=input-group-control]:focus-visible]:ring-0",
              )}
            >
              <InputGroupInput
                aria-label={mode === "range" ? "Date range" : "Date"}
                placeholder="dd/mm/yyyy"
                value={typed}
                onChange={(e) => {
                  const el = e.currentTarget;
                  const caret = el.selectionStart ?? el.value.length;
                  const digitCount = el.value
                    .slice(0, caret)
                    .replace(/\D/g, "").length;
                  const appending = digitCount >= lastDigitsRef.current;
                  const masked = maskDateInput(el.value, appending);
                  lastDigitsRef.current = (masked.match(/\d/g) ?? []).length;
                  setTyped(masked);
                  const parsed = parseDate(masked);
                  setPreview(parsed);
                  if (parsed) {
                    setMonth(parsed);
                  }
                  const nextCaret = caretInMasked(masked, digitCount);
                  requestAnimationFrame(() =>
                    el.setSelectionRange(nextCaret, nextCaret),
                  );
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setOpen(true);
                  }
                  if (e.key === "Enter" && preview) {
                    e.preventDefault();
                    handleSingleSelect(preview);
                  }
                }}
              />
              <InputGroupAddon align="inline-end">
                <PopoverTrigger asChild>
                  <InputGroupButton
                    id="date-picker"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Select date"
                  >
                    <CalendarIcon />
                    <span className="sr-only">Select date</span>
                  </InputGroupButton>
                </PopoverTrigger>
              </InputGroupAddon>
            </InputGroup>
          </PopoverAnchor>
          {panelContent}
        </Popover>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              data-slot="date-picker-trigger"
              className={cn(
                datePickerFieldClasses,
                "flex w-full cursor-pointer items-center gap-2 px-3.5 pr-2.5 text-left outline-hidden select-none hover:border-line-strong focus-visible:border-[1.5px] focus-visible:border-primary",
                "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='text-'])]:text-muted-foreground",
              )}
            >
              <CalendarIcon className="size-4" />
              <span
                className={cn(
                  "flex-1 truncate",
                  !value && "text-muted-foreground",
                )}
              >
                {value || placeholder}
              </span>
              <ChevronDownIcon className="size-3.5" />
            </button>
          </PopoverTrigger>
          {panelContent}
        </Popover>
      )}
    </div>
  );
}
