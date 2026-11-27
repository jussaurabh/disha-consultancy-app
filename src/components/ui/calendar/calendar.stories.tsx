import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { CalendarValue } from "@ui-sdk/react/calendar"
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "./calendar"

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * One styled set of parts over @ui-sdk/react/calendar. Every variation from
 * the ui-sdk docs composes from the same exports: selection modes (single,
 * multiple, range), two months, range limits, min/max bounds, unavailable
 * matchers, month/year selects, fixed weeks, locale, disabled/read-only and
 * controlled state. Stories pin today="2026-10-16" so the copper ring and
 * starting month are deterministic.
 */
const meta = {
  title: "UI/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Month grid over @ui-sdk/react/calendar — single, multiple and range selection with DC panel styling (rounded-xl border-line bg-surface p-3, 36×34 cells on a 2px grid). Bare <Calendar /> renders nav + grid; compose the exported parts for two months, month/year selects or custom day content. Every primitive prop (deselectable, weekStartsOn, timeZone, controller, …) passes through.",
      },
    },
  },
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

function Nav() {
  return (
    <div data-slot="calendar-nav" className="flex items-center gap-1 pb-2">
      <CalendarPrevious />
      <CalendarHeading />
      <CalendarNext />
    </div>
  )
}

function Grid({ offset = 0 }: { offset?: number }) {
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

export const Single: Story = {
  name: "Single date",
  render: () => <Calendar today="2026-10-16" defaultValue="2026-10-16" />,
}

export const Deselectable: Story = {
  render: () => (
    <Calendar today="2026-10-16" defaultValue="2026-10-16" deselectable />
  ),
}

export const Multiple: Story = {
  name: "Multiple dates",
  render: () => (
    <Calendar
      mode="multiple"
      today="2026-10-16"
      defaultValue={["2026-10-07", "2026-10-16", "2026-10-26"]}
    />
  ),
}

export const Range: Story = {
  name: "Range",
  render: () => (
    <Calendar
      mode="range"
      today="2026-10-16"
      defaultValue={["2026-10-12", "2026-10-16"]}
    />
  ),
}

export const RangeTwoMonths: Story = {
  name: "Range · two months",
  render: () => (
    <Calendar
      mode="range"
      months={2}
      pageBy="page"
      monthFormat="short"
      today="2026-10-16"
      defaultValue={["2026-10-12", "2026-11-06"]}
    >
      <Nav />
      <div className="flex gap-6">
        <Grid offset={0} />
        <Grid offset={1} />
      </div>
    </Calendar>
  ),
}

export const RangeLimits: Story = {
  name: "Range · min/max days + unavailable span",
  render: () => (
    <Calendar
      mode="range"
      today="2026-10-16"
      minDays={3}
      maxDays={8}
      unavailable={{ from: "2026-10-17", to: "2026-10-18" }}
      allowUnavailable
    />
  ),
}

export const MinMax: Story = {
  name: "Min / max bounds",
  render: () => (
    <Calendar
      today="2026-10-16"
      defaultValue="2026-10-16"
      min="2026-10-05"
      max="2026-11-20"
    />
  ),
}

export const Unavailable: Story = {
  render: () => (
    <Calendar
      today="2026-10-16"
      defaultValue="2026-10-16"
      unavailable={[
        "2026-10-08",
        { from: "2026-10-20", to: "2026-10-23" },
        { weekday: [0, 6] },
      ]}
    />
  ),
}

export const MonthYearSelects: Story = {
  name: "Month & year selects",
  render: () => (
    <Calendar
      today="2026-10-16"
      defaultMonth="1990-06"
      min="1920-01-01"
      max="2026-10-16"
    >
      <div data-slot="calendar-nav" className="flex items-center gap-1 pb-2">
        <CalendarPrevious />
        <CalendarHeading />
        <div className="flex gap-1">
          <CalendarMonthSelect aria-label="Month" />
          <CalendarYearSelect aria-label="Year" />
        </div>
        <CalendarNext />
      </div>
      <Grid />
    </Calendar>
  ),
}

export const FixedWeeks: Story = {
  name: "Fixed weeks · outside days hidden",
  render: () => (
    <Calendar
      today="2026-10-16"
      defaultMonth="2026-02"
      fixedWeeks
      showOutsideDays={false}
    />
  ),
}

export const Locale: Story = {
  name: "Locale · German, Monday first",
  render: () => (
    <Calendar
      today="2026-10-16"
      defaultValue="2026-10-16"
      locale="de-DE"
      weekStartsOn={1}
      weekdayFormat="narrow"
    />
  ),
}

export const DisabledReadOnly: Story = {
  name: "Disabled & read-only",
  render: () => (
    <div className="flex items-start gap-6">
      <Calendar today="2026-10-16" defaultValue="2026-10-16" disabled />
      <Calendar today="2026-10-16" defaultValue="2026-10-16" readOnly />
    </div>
  ),
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState<CalendarValue>("2026-10-16")
    return (
      <div className="flex flex-col items-start gap-3">
        <Calendar
          today="2026-10-16"
          value={value}
          onValueChange={(next) => setValue(next)}
        />
        <output className="font-body text-sm text-muted-foreground">
          Selected: {JSON.stringify(value)}
        </output>
      </div>
    )
  },
}
