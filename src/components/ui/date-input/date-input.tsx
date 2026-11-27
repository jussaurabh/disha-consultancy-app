import * as React from "react"
import { cn } from "cn"
import {
  DateInput as DateInputPrimitive,
  DateInputSegment as DateInputSegmentPrimitive,
} from "@ui-sdk/react/date-input"

/**
 * DC design system — "04 / Inputs" board (DC DESIGN SYSTEM · V1.0) applied to
 * @ui-sdk/react/date-input (segmented date, locale-ordered spinbuttons).
 *
 * Field box: h 42 (h-10.5) · rounded-lg (10) · border-line bg-field · px-3.5
 * · Inter 400 14/18 · focus = accent border 1.5px through focus-within (the
 * segments own focus, the box reacts to it) · invalid dyes the border
 * destructive · disabled sinks to the ground fill with muted text.
 *
 * Segments: numerics sit on ch widths (2ch, 4ch for year, 3.5ch for AM/PM),
 * literal separators read muted and don't select. Empty segments show their
 * placeholder in muted. The root is a group: name it with aria-label (the DC
 * Field family is layout-only and does not wire its label to the segments).
 */

type DateInputProps = React.ComponentProps<typeof DateInputPrimitive>
type DateInputSegmentProps = React.ComponentProps<typeof DateInputSegmentPrimitive>

const dateInputStyles =
  "flex h-10.5 w-full min-w-0 items-center rounded-lg border border-line bg-field px-3.5 py-1 font-body text-sm leading-[18px] text-foreground outline-none transition-[color,border-color,box-shadow] duration-150 not-data-[disabled]:not-data-[invalid]:not-focus-within:hover:border-line-strong focus-within:border-[1.5px] focus-within:border-primary data-[invalid]:border-destructive data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:border-line data-[disabled]:bg-background data-[disabled]:text-muted-foreground/60"

const segmentStyles =
  "w-[2ch] rounded-sm bg-transparent text-center font-body text-sm leading-[18px] text-foreground caret-primary outline-none placeholder:text-muted-foreground/70 selection:bg-primary selection:text-primary-foreground data-[type=year]:w-[4ch] data-[type=dayPeriod]:w-[3.5ch] data-[type=literal]:w-auto data-[type=literal]:select-none data-[type=literal]:px-0.5 data-[type=literal]:text-muted-foreground data-[disabled]:cursor-not-allowed"

function DateInput({ className, ...props }: DateInputProps) {
  return (
    <DateInputPrimitive className={cn(dateInputStyles, className)} {...props} />
  )
}

function DateInputSegment({ className, ...props }: DateInputSegmentProps) {
  return (
    <DateInputSegmentPrimitive
      className={cn(segmentStyles, className)}
      {...props}
    />
  )
}

export { DateInput, DateInputSegment }
