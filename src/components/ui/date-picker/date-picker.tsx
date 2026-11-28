import * as React from "react"
import { CalendarIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import {
  DatePicker as DatePickerPrimitive,
  DatePickerClear as DatePickerClearPrimitive,
  DatePickerContent as DatePickerContentPrimitive,
  DatePickerHint as DatePickerHintPrimitive,
  DatePickerInput as DatePickerInputPrimitive,
  DatePickerPreset as DatePickerPresetPrimitive,
  DatePickerTrigger as DatePickerTriggerPrimitive,
  type DatePickerMode,
  type DatePickerValue,
} from "@ui-sdk/react/date-picker"
import { CalendarDefault } from "@/components/ui/calendar"
import { DateInput } from "@/components/ui/date-input"

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * Styled composition over @ui-sdk/react/date-picker. The popup is the
 * primitive's own DatePickerContent (top layer, sheet on small touch screens)
 * — no Popover part is involved. Trigger/clear reuse the 04 / Inputs shell:
 * 42-high rows, rounded-lg, accent hover; the popup panel is the Paper panel
 * (min-w 288, p-3, rounded-xl, border-line, shadow-md) holding the styled
 * CalendarDefault grid.
 *
 * Bare <DatePicker /> renders the default field row + hint + calendar; pass
 * `label` to name its input(s). Compose the exported parts for range fields,
 * presets, custom anchors, or hint copy — every primitive prop still passes
 * through. All @ui-sdk/react/calendar styled parts work inside content.
 */

type DatePickerProps = React.ComponentProps<typeof DatePickerPrimitive> & {
  /** Names the input(s) of the default composition; compose parts for full control. */
  label?: string
}
type DatePickerInputProps = React.ComponentProps<typeof DatePickerInputPrimitive>
type DatePickerTriggerProps = React.ComponentProps<typeof DatePickerTriggerPrimitive>
type DatePickerHintProps = React.ComponentProps<typeof DatePickerHintPrimitive>
type DatePickerClearProps = React.ComponentProps<typeof DatePickerClearPrimitive>
type DatePickerPresetProps = React.ComponentProps<typeof DatePickerPresetPrimitive>
type DatePickerContentProps = React.ComponentProps<typeof DatePickerContentPrimitive>

const inputStyles =
  "h-10.5 min-w-0 flex-1 rounded-lg border border-line bg-field px-3.5 py-1 font-body text-sm leading-[18px] text-foreground outline-none transition-[color,border-color,box-shadow] duration-150 placeholder:text-muted-foreground not-data-[disabled]:not-data-[invalid]:hover:border-line-strong focus-visible:border-[1.5px] focus-visible:border-primary data-[invalid]:border-destructive data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:border-line data-[disabled]:bg-background data-[disabled]:text-muted-foreground/60 selection:bg-primary selection:text-primary-foreground"

const triggerStyles =
  "inline-flex size-10.5 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[open]:bg-accent-soft data-[open]:text-ink disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

const clearStyles =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center self-center rounded-md text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

const hintStyles = "block font-body text-xs leading-normal text-muted-foreground"

const presetStyles =
  "inline-flex h-7 cursor-pointer items-center rounded-md px-2.5 font-body text-[12px] font-medium text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-accent-soft data-[selected]:text-ink disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5"

const contentStyles =
  "z-50 w-fit min-w-72 rounded-xl border border-line bg-surface p-3 font-body text-ink shadow-md outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0 motion-reduce:transition-none data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none"

function DatePickerDefaultFields({
  label,
  mode,
}: {
  label?: string
  mode: DatePickerMode
}) {
  const range = mode === "range"
  return (
    <div data-slot="date-picker-field" className="flex items-center gap-1">
      <DatePickerInput
        aria-label={label ? (range ? `${label} start` : label) : range ? "Start date" : undefined}
        placeholder={label ? (range ? `${label} start` : label) : range ? "Start date" : undefined}
      />
      {range && (
        <span
          aria-hidden="true"
          className="font-body text-sm leading-[18px] text-muted-foreground"
        >
          –
        </span>
      )}
      {range && (
        <DatePickerInput
          end
          aria-label={label ? `${label} end` : "End date"}
          placeholder={label ? `${label} end` : "End date"}
        />
      )}
      <DatePickerTrigger />
    </div>
  )
}

function DatePickerDefault({
  label,
  mode,
  months,
}: {
  label?: string
  mode: DatePickerMode
  months: number
}) {
  return (
    <>
      <DatePickerDefaultFields label={label} mode={mode} />
      <DatePickerHint className="mt-1.5" />
      <DatePickerContent>
        <CalendarDefault months={months} />
      </DatePickerContent>
    </>
  )
}

function DatePicker({ className, label, mode, months, children, ...props }: DatePickerProps) {
  return (
    <DatePickerPrimitive
      mode={mode}
      months={months}
      className={cn(className)}
      {...props}
    >
      {children ?? (
        <DatePickerDefault
          label={label}
          mode={mode ?? "single"}
          months={months ?? 1}
        />
      )}
    </DatePickerPrimitive>
  )
}

function DatePickerInput({ className, ...props }: DatePickerInputProps) {
  return (
    <DatePickerInputPrimitive className={cn(inputStyles, className)} {...props} />
  )
}

function DatePickerTrigger({ className, children, ...props }: DatePickerTriggerProps) {
  return (
    <DatePickerTriggerPrimitive className={cn(triggerStyles, className)} {...props}>
      {children ?? <CalendarIcon aria-hidden="true" />}
    </DatePickerTriggerPrimitive>
  )
}

function DatePickerHint({ className, ...props }: DatePickerHintProps) {
  return (
    <DatePickerHintPrimitive className={cn(hintStyles, className)} {...props} />
  )
}

function DatePickerClear({ className, children, ...props }: DatePickerClearProps) {
  return (
    <DatePickerClearPrimitive className={cn(clearStyles, className)} {...props}>
      {children ?? <XIcon aria-hidden="true" />}
    </DatePickerClearPrimitive>
  )
}

function DatePickerPreset({ className, ...props }: DatePickerPresetProps) {
  return (
    <DatePickerPresetPrimitive
      className={cn(presetStyles, className)}
      {...props}
    />
  )
}

function DatePickerContent({ className, ...props }: DatePickerContentProps) {
  return (
    <DatePickerContentPrimitive
      className={cn(contentStyles, className)}
      {...props}
    />
  )
}

type DatePickerValueDetails = Parameters<
  NonNullable<React.ComponentProps<typeof DatePickerPrimitive>["onValueChange"]>
>[1]

type DatePickerSegmentedProps = Omit<
  React.ComponentProps<typeof DatePickerPrimitive>,
  "children" | "mode" | "month" | "onMonthChange" | "granularity" | "hourCycle"
> & {
  /** Accessible name for the segmented field. */
  label?: string
  /** Calendars shown in the popup, side by side. */
  months?: number
  /** Element to anchor the calendar popup to (HTMLElement or virtual anchor). */
  anchor?: HTMLElement | { getBoundingClientRect: () => { x: number; y: number; width: number; height: number } } | { x: number; y: number } | null
  /** Alignment of the popup relative to the anchor. */
  align?: "start" | "center" | "end"
  /** Hint text shown below the field (e.g., format description). */
  hint?: string
}

/**
 * Segmented date field + calendar popup, linked both ways: typing fills
 * segments live and marks the date in the calendar; a pick in the calendar
 * fills the segments. The popup turns to a month typed from elsewhere.
 *
 * Runs the single-date bridge itself (DateInput ↔ DatePicker share one ISO
 * value), so mode/month/granularity options are not exposed. DateInput's
 * change reasons differ from DatePicker's; the details shape is the same.
 */
function DatePickerSegmented({
  className,
  label = "Date",
  months = 1,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  unavailable,
  locale,
  disabled,
  readOnly,
  anchor,
  align = "start",
  hint,
  ...props
}: DatePickerSegmentedProps) {
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<DatePickerValue>(
    defaultValue ?? null,
  )
  const selected = controlled ? value : internal
  const date = typeof selected === "string" ? selected : null

  const [month, setMonth] = React.useState<string | undefined>(
    date ? date.slice(0, 7) : undefined,
  )

  // Use a callback ref pattern like the Range story - store the anchor element in state
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const anchorRef = anchor ?? anchorEl

  const change = (next: DatePickerValue, details: DatePickerValueDetails) => {
    if (!controlled) setInternal(next)
    if (typeof next === "string") setMonth(next.slice(0, 7))
    onValueChange?.(next, details)
  }

  const setFieldRef = (el: HTMLElement | null) => {
    if (!anchor) setAnchorEl(el)
  }

  return (
    <DatePickerPrimitive
      mode="single"
      value={controlled ? value : internal}
      onValueChange={change}
      month={month}
      onMonthChange={setMonth}
      min={min}
      max={max}
      unavailable={unavailable}
      className={cn(className)}
      {...props}
    >
      <div
        ref={setFieldRef}
        data-slot="date-picker-field"
        className="flex items-center gap-1"
      >
        <DateInput
          className="flex-1"
          aria-label={label}
          value={date}
          defaultValue={typeof defaultValue === "string" ? defaultValue : null}
          onValueChange={(next, details) =>
            change(next, details as DatePickerValueDetails)
          }
          min={min}
          max={max}
          unavailable={unavailable}
          locale={locale}
          disabled={disabled}
          readOnly={readOnly}
        />
        <DatePickerTrigger />
      </div>
      {hint && (
        <DatePickerHint className="mt-1.5">
          {hint}
        </DatePickerHint>
      )}
      <DatePickerContent anchor={anchorRef} align={align} side="bottom" sideOffset={4}>
        <CalendarDefault months={months} />
      </DatePickerContent>
    </DatePickerPrimitive>
  )
}

export {
  DatePicker,
  DatePickerInput,
  DatePickerTrigger,
  DatePickerHint,
  DatePickerClear,
  DatePickerPreset,
  DatePickerContent,
  DatePickerSegmented,
}
