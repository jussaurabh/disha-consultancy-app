import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"
import {
  Calendar as CalendarPrimitive,
  CalendarDay as CalendarDayPrimitive,
  CalendarGrid as CalendarGridPrimitive,
  CalendarHeading as CalendarHeadingPrimitive,
  CalendarMonthSelect as CalendarMonthSelectPrimitive,
  CalendarNext as CalendarNextPrimitive,
  CalendarPrevious as CalendarPreviousPrimitive,
  CalendarWeekday as CalendarWeekdayPrimitive,
  CalendarWeekdays as CalendarWeekdaysPrimitive,
  CalendarWeeks as CalendarWeeksPrimitive,
  CalendarYearSelect as CalendarYearSelectPrimitive,
} from "@ui-sdk/react/calendar"

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * Styled composition over @ui-sdk/react/calendar (headless grid primitive).
 * Panel: rounded-xl (14) · border-line · bg-surface · p-3 · day cells 36×34
 * with 2px table spacing (7 × 36 + 6 × 2 = 264 → 288 panel with padding).
 *
 * Selection: data-selected fills endpoints and single picks with accent;
 * data-range-middle washes the span with accent-soft; data-preview tints the
 * range being picked; data-today rings the day in copper. Unavailable days
 * stay focusable (APG) but read muted with a strike. Days past min/max and
 * nav buttons at the bounds drop to disabled styles.
 *
 * `<Calendar />` with no children renders the default nav + grid structure.
 * Pass children (any ui-sdk composition) for two months, custom month/year
 * selects, custom day content — every primitive prop still passes through.
 * Drop the panel chrome with className="border-0 bg-transparent p-0 shadow-none"
 * when the calendar sits inside a Popover content panel.
 */

type CalendarProps = React.ComponentProps<typeof CalendarPrimitive>
type CalendarPreviousProps = React.ComponentProps<typeof CalendarPreviousPrimitive>
type CalendarHeadingProps = React.ComponentProps<typeof CalendarHeadingPrimitive>
type CalendarNextProps = React.ComponentProps<typeof CalendarNextPrimitive>
type CalendarMonthSelectProps = React.ComponentProps<typeof CalendarMonthSelectPrimitive>
type CalendarYearSelectProps = React.ComponentProps<typeof CalendarYearSelectPrimitive>
type CalendarGridProps = React.ComponentProps<typeof CalendarGridPrimitive>
type CalendarWeekdaysProps = React.ComponentProps<typeof CalendarWeekdaysPrimitive>
type CalendarWeekdayProps = React.ComponentProps<typeof CalendarWeekdayPrimitive>
type CalendarWeeksProps = React.ComponentProps<typeof CalendarWeeksPrimitive>
type CalendarDayProps = React.ComponentProps<typeof CalendarDayPrimitive>

const calendarStyles =
  "w-fit rounded-xl border border-line bg-surface p-3 font-body text-ink shadow-xs"

const navButtonStyles =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

const headingStyles = "flex-1 text-center font-body text-sm font-semibold text-ink"

const selectStyles =
  "h-8 cursor-pointer rounded-md border border-line bg-field px-2 font-body text-sm text-ink outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"

const gridStyles = "border-separate [border-spacing:2px]"

const weekdayStyles =
  "h-8 w-9 align-middle text-center font-body text-xs font-medium text-muted-foreground"

const dayStyles =
  "h-[34px] w-9 cursor-pointer select-none rounded-md text-center align-middle font-body text-sm text-ink outline-none transition-colors duration-150 hover:bg-surface-pressed focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-surface data-[outside]:text-muted-foreground data-[unavailable]:text-muted-foreground data-[unavailable]:line-through data-[disabled]:pointer-events-none data-[disabled]:text-muted-foreground/60 data-[selected]:bg-accent data-[selected]:text-primary-foreground data-[selected]:hover:bg-accent-hover data-[selected]:data-[range-middle]:bg-accent-soft data-[selected]:data-[range-middle]:text-ink data-[selected]:data-[range-middle]:hover:bg-accent-soft data-[range-middle]:rounded-none data-[range-start]:rounded-l-md data-[range-start]:rounded-r-none data-[range-end]:rounded-r-md data-[range-end]:rounded-l-none data-[range-start]:data-[range-end]:rounded-md data-[preview]:bg-accent-soft/50 data-[preview]:text-ink data-[today]:ring-1 data-[today]:ring-inset data-[today]:ring-copper/60"

function CalendarDefaultGrid({ offset = 0 }: { offset?: number }) {
  return (
    <CalendarGrid offset={offset}>
      <CalendarWeekdays>
        {(index) => <CalendarWeekday index={index} />}
      </CalendarWeekdays>
      <CalendarWeeks>
        {(cell) => <CalendarDay value={cell.date} />}
      </CalendarWeeks>
    </CalendarGrid>
  )
}

function CalendarDefault({ months }: { months: number }) {
  return (
    <>
      <div data-slot="calendar-nav" className="flex items-center gap-1 pb-2">
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
      </div>
      {months === 1 ? (
        <CalendarDefaultGrid />
      ) : (
        <div data-slot="calendar-grids" className="flex gap-6">
          {Array.from({ length: months }, (_, offset) => (
            <CalendarDefaultGrid key={offset} offset={offset} />
          ))}
        </div>
      )}
    </>
  )
}

function Calendar({ className, months, children, ...props }: CalendarProps) {
  return (
    <CalendarPrimitive
      months={months}
      className={cn(calendarStyles, className)}
      {...props}
    >
      {children ?? <CalendarDefault months={months ?? 1} />}
    </CalendarPrimitive>
  )
}

function CalendarPrevious({ className, children, ...props }: CalendarPreviousProps) {
  return (
    <CalendarPreviousPrimitive className={cn(navButtonStyles, className)} {...props}>
      {children ?? <ChevronLeftIcon aria-hidden="true" />}
    </CalendarPreviousPrimitive>
  )
}

function CalendarHeading({ className, ...props }: CalendarHeadingProps) {
  return (
    <CalendarHeadingPrimitive className={cn(headingStyles, className)} {...props} />
  )
}

function CalendarNext({ className, children, ...props }: CalendarNextProps) {
  return (
    <CalendarNextPrimitive className={cn(navButtonStyles, className)} {...props}>
      {children ?? <ChevronRightIcon aria-hidden="true" />}
    </CalendarNextPrimitive>
  )
}

function CalendarMonthSelect({ className, ...props }: CalendarMonthSelectProps) {
  return (
    <CalendarMonthSelectPrimitive
      className={cn(selectStyles, className)}
      {...props}
    />
  )
}

function CalendarYearSelect({ className, ...props }: CalendarYearSelectProps) {
  return (
    <CalendarYearSelectPrimitive
      className={cn(selectStyles, className)}
      {...props}
    />
  )
}

function CalendarGrid({ className, ...props }: CalendarGridProps) {
  return (
    <CalendarGridPrimitive className={cn(gridStyles, className)} {...props} />
  )
}

function CalendarWeekdays({ className, ...props }: CalendarWeekdaysProps) {
  return <CalendarWeekdaysPrimitive className={cn(className)} {...props} />
}

function CalendarWeekday({ className, ...props }: CalendarWeekdayProps) {
  return (
    <CalendarWeekdayPrimitive className={cn(weekdayStyles, className)} {...props} />
  )
}

function CalendarWeeks({ className, ...props }: CalendarWeeksProps) {
  return <CalendarWeeksPrimitive className={cn(className)} {...props} />
}

function CalendarDay({ className, children, ...props }: CalendarDayProps) {
  return (
    <CalendarDayPrimitive className={cn(dayStyles, className)} {...props}>
      {children}
    </CalendarDayPrimitive>
  )
}

export {
  Calendar,
  CalendarDefault,
  CalendarDefaultGrid,
  CalendarPrevious,
  CalendarHeading,
  CalendarNext,
  CalendarMonthSelect,
  CalendarYearSelect,
  CalendarGrid,
  CalendarWeekdays,
  CalendarWeekday,
  CalendarWeeks,
  CalendarDay,
}
