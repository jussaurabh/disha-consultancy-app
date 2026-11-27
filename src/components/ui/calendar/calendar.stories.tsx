import type { Meta, StoryObj } from "@storybook/react-vite"
import { Calendar } from "./calendar"
import { useState } from "react"
import { arSA, he } from "react-day-picker/locale"
import type { DateRange } from "react-day-picker"

/**
 * DC design system — Calendar component (built on react-day-picker).
 *
 * Selection modes: single · range
 * Caption layouts: label (default) · dropdown (month/year)
 * Cell size: CSS variable `--cell-size` (default: --spacing(7))
 * Radius: `--cell-radius` (default: var(--radius-md))
 *
 * Brand tokens: primary (#2F6B5B), accent (#2F6B5B), accent-soft (#E4EBE5)
 */
const meta = {
  title: "UI/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Calendar component for date selection. Supports single date, range selection, month/year dropdowns, week numbers, and custom styling via DC brand tokens.",
      },
    },
  },
  argTypes: {
    mode: {
      control: "select",
      options: ["single", "range", "multiple"],
      description: "Selection mode. 'single' for one date, 'range' for start/end dates.",
    },
    captionLayout: {
      control: "select",
      options: ["label", "dropdown"],
      description: "Caption display mode. 'label' shows month/year label, 'dropdown' adds select dropdowns.",
    },
    showOutsideDays: {
      control: "boolean",
      description: "Show days from previous/next months.",
    },
    showWeekNumber: {
      control: "boolean",
      description: "Display week numbers column.",
    },
    numberOfMonths: {
      control: "number",
      description: "Number of months to display side by side.",
    },
    buttonVariant: {
      control: "select",
      options: ["ghost", "outline", "secondary", "default", "destructive"],
      description: "Button variant for navigation and day buttons.",
    },
    disabled: {
      control: "boolean",
      description: "Disable the entire calendar.",
    },
  },
  args: {
    mode: "single",
    captionLayout: "label",
    showOutsideDays: true,
    showWeekNumber: false,
    numberOfMonths: 1,
    buttonVariant: "ghost",
    disabled: false,
  },
} satisfies Meta<typeof Calendar>

export default meta

type Story = StoryObj<typeof meta>

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-body text-[10px] font-semibold uppercase leading-3 tracking-[0.08em] text-muted-foreground">
      {children}
    </span>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
      {children}
    </h3>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 flex flex-col gap-2">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </section>
  )
}

function Row({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-5 border-b border-border py-7 last:border-b-0 md:grid-cols-[240px_1fr] md:items-center">
      <div className="flex flex-col gap-1">
        <span className="font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.14em] text-foreground">
          {label}
        </span>
        {note ? (
          <span className="font-body text-xs leading-4 text-muted-foreground">{note}</span>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

function State({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      {children}
      <Caption>{label}</Caption>
    </div>
  )
}

/** Single date selection — default mode. */
function SingleDateSelection() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Default" note="Click a day to select">
        <State label="No date selected">
          <Calendar mode="single" selected={date} onSelect={setDate} />
        </State>
        <State label="Date selected">
          <Calendar mode="single" selected={new Date()} onSelect={setDate} />
        </State>
      </Row>
      <Row label="With initial month" note="defaultMonth sets the initially visible month">
        <State label="defaultMonth={new Date(2025, 5)}">
          <Calendar mode="single" defaultMonth={new Date(2025, 5)} />
        </State>
      </Row>
    </div>
  )
}

/** Range selection — start and end dates. */
function RangeSelection() {
  const [range, setRange] = useState<DateRange | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Default" note="Select start and end date">
        <State label="Empty range">
          <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />
        </State>
        <State label="Range selected">
          <Calendar
            mode="range"
            selected={{ from: new Date(2025, 5, 10), to: new Date(2025, 5, 20) }}
            onSelect={setRange}
            numberOfMonths={2}
          />
        </State>
      </Row>
      <Row label="Single month" note="Range in one month view">
        <State label="numberOfMonths={1}">
          <Calendar
            mode="range"
            selected={{ from: new Date(2025, 5, 10), to: new Date(2025, 5, 20) }}
            onSelect={setRange}
            numberOfMonths={1}
          />
        </State>
      </Row>
    </div>
  )
}

/** Month & Year dropdowns — captionLayout="dropdown". */
function DropdownCaption() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Single" note={'captionLayout="dropdown" adds month/year selects'}>
        <State label="Single date">
          <Calendar mode="single" captionLayout="dropdown" selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="Range" note="Dropdown works with range mode too">
        <State label="Date range">
          <Calendar
            mode="range"
            captionLayout="dropdown"
            selected={{ from: new Date(2025, 5, 10), to: new Date(2025, 5, 20) }}
            onSelect={() => {}}
            numberOfMonths={2}
          />
        </State>
      </Row>
    </div>
  )
}

/** Week numbers column. */
function WeekNumbers() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Single" note="showWeekNumber adds ISO week column">
        <State label="With week numbers">
          <Calendar mode="single" showWeekNumber selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="Range" note="Week numbers work with range mode">
        <State label="Range with weeks">
          <Calendar
            mode="range"
            showWeekNumber
            selected={{ from: new Date(2025, 5, 10), to: new Date(2025, 5, 20) }}
            onSelect={() => {}}
            numberOfMonths={2}
          />
        </State>
      </Row>
    </div>
  )
}

/** Custom cell sizes via CSS variable. */
function CellSizes() {
  return (
    <div className="flex flex-col">
      <Row label="Default (28px)" note="[--cell-size:--spacing(7)] — default">
        <State label="Default">
          <Calendar className="[--cell-size:--spacing(7)]" />
        </State>
      </Row>
      <Row label="Compact (24px)" note="[--cell-size:--spacing(6)] — dense">
        <State label="Compact">
          <Calendar className="[--cell-size:--spacing(6)]" />
        </State>
      </Row>
      <Row label="Large (32px)" note="[--cell-size:--spacing(8)] — spacious">
        <State label="Large">
          <Calendar className="[--cell-size:--spacing(8)]" />
        </State>
      </Row>
      <Row label="Responsive" note="Smaller on mobile, larger on desktop">
        <State label="md breakpoint">
          <Calendar className="[--cell-size:--spacing(6)] md:[--cell-size:--spacing(8)]" />
        </State>
      </Row>
    </div>
  )
}

/** Multiple months displayed side by side. */
function MultipleMonths() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Two months" note="numberOfMonths={2}">
        <State label="Single selection">
          <Calendar mode="single" numberOfMonths={2} selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="Three months" note="numberOfMonths={3}">
        <State label="Single selection">
          <Calendar mode="single" numberOfMonths={3} selected={date} onSelect={setDate} />
        </State>
      </Row>
    </div>
  )
}

/** Disabled dates and days. */
function DisabledDates() {
  const [date, setDate] = useState<Date | undefined>()

  // Disable weekends
  const disableWeekends = (day: Date) => {
    return day.getDay() === 0 || day.getDay() === 6
  }

  // Disable past dates
  const disablePast = (day: Date) => {
    return day < new Date(new Date().setHours(0, 0, 0, 0))
  }

  // Disable specific dates
  const disabledDates = [
    new Date(2025, 5, 15),
    new Date(2025, 5, 22),
    new Date(2025, 5, 29),
  ]

  return (
    <div className="flex flex-col">
      <Row label="Weekends disabled" note="Function returning true for Sat/Sun">
        <State label="disable={disableWeekends}">
          <Calendar mode="single" disabled={disableWeekends} selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="Past dates disabled" note="Function returning true for dates before today">
        <State label="disable={disablePast}">
          <Calendar mode="single" disabled={disablePast} selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="Specific dates disabled" note="Array of Date objects">
        <State label="disabled={array}">
          <Calendar mode="single" disabled={disabledDates} selected={date} onSelect={setDate} />
        </State>
      </Row>
    </div>
  )
}

/** Right-to-left layout support. */
function RTL() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="RTL single" note={'dir="rtl" with Arabic locale'}>
        <State label="Arabic (ar-SA)">
          <Calendar mode="single" dir="rtl" locale={arSA} selected={date} onSelect={setDate} />
        </State>
      </Row>
      <Row label="RTL range" note="Range selection in RTL">
        <State label="Hebrew (he-IL)">
          <Calendar
            mode="range"
            dir="rtl"
            locale={he}
            selected={{ from: new Date(2025, 5, 10), to: new Date(2025, 5, 20) }}
            onSelect={() => {}}
            numberOfMonths={2}
          />
        </State>
      </Row>
      <Row label="RTL dropdown" note="Dropdown captions in RTL">
        <State label="Arabic with dropdown">
          <Calendar mode="single" dir="rtl" locale={arSA} captionLayout="dropdown" selected={date} onSelect={setDate} />
        </State>
      </Row>
    </div>
  )
}

/** Integration with form inputs / popovers. */
function InputIntegration() {
  const [date, setDate] = useState<Date | undefined>()

  return (
    <div className="flex flex-col">
      <Row label="Controlled input" note="Calendar as controlled component">
        <State label={`Selected: ${date?.toLocaleDateString() ?? "None"}`}>
          <div className="flex gap-4 items-end">
            <div className="flex flex-col gap-2 w-64">
              <label className="font-body text-xs font-medium text-muted-foreground">Start date</label>
              <input
                type="date"
                value={date?.toISOString().split("T")[0] ?? ""}
                onChange={(e) => setDate(e.target.value ? new Date(e.target.value) : undefined)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <Calendar mode="single" selected={date} onSelect={setDate} />
          </div>
        </State>
      </Row>
    </div>
  )
}

/** Navigation button variants. */
function NavigationVariants() {
  return (
    <div className="flex flex-col">
      <Row label="Ghost (default)" note={'buttonVariant="ghost" — minimal'}>
        <State label="Ghost">
          <Calendar buttonVariant="ghost" />
        </State>
      </Row>
      <Row label="Outline" note={'buttonVariant="outline" — bordered'}>
        <State label="Outline">
          <Calendar buttonVariant="outline" />
        </State>
      </Row>
      <Row label="Secondary" note={'buttonVariant="secondary" — muted bg'}>
        <State label="Secondary">
          <Calendar buttonVariant="secondary" />
        </State>
      </Row>
    </div>
  )
}

/** Full board showing all variations. */
function Board() {
  return (
    <div className="min-h-screen w-full bg-background px-8 py-10 md:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col">
        <div className="flex items-center gap-2">
          <Caption>Component library — UI</Caption>
          <span className="font-body text-[10px] text-muted-foreground">·</span>
          <Caption>DC design system · V1.0</Caption>
        </div>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
          Calendar
        </h2>
        <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted-foreground">
          Date selection component built on react-day-picker. Single date, range, dropdowns, week numbers,
          responsive cell sizes, RTL, and disabled date patterns — all styled with DC brand tokens.
        </p>

        <Block title="Single Date Selection">
          <SingleDateSelection />
        </Block>

        <Block title="Range Selection">
          <RangeSelection />
        </Block>

        <Block title="Month & Year Dropdowns">
          <DropdownCaption />
        </Block>

        <Block title="Week Numbers">
          <WeekNumbers />
        </Block>

        <Block title="Cell Sizes">
          <CellSizes />
        </Block>

        <Block title="Multiple Months">
          <MultipleMonths />
        </Block>

        <Block title="Disabled Dates">
          <DisabledDates />
        </Block>

        <Block title="RTL Support">
          <RTL />
        </Block>

        <Block title="Input Integration">
          <InputIntegration />
        </Block>

        <Block title="Navigation Button Variants">
          <NavigationVariants />
        </Block>

        <p className="mt-12 border-t border-border pt-6 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Primary: #2F6B5B · Accent soft: #E4EBE5 · Radius: var(--radius-md) · Cell: --spacing(7)
        </p>
      </div>
    </div>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-background px-8 py-10 md:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col">{children}</div>
    </div>
  )
}

/** Every variation on the light Paper board. */
export const Light: Story = {
  render: () => <Board />,
}

/** Every variation on the dark Paper board. */
export const Dark: Story = {
  render: () => (
    <div className="dark">
      <Board />
    </div>
  ),
}

/** Single interactive calendar driven by controls. */
export const Playground: Story = {
  render: (args) => (
    <div className="flex min-h-52 items-center justify-center bg-background p-10">
      <Calendar {...args} />
    </div>
  ),
}

/** Single date selection stories. */
export const SingleDefault: Story = {
  render: () => (
    <Screen>
      <Block title="Single Date Selection">
        <SingleDateSelection />
      </Block>
    </Screen>
  ),
}

export const SingleWithDefaultMonth: Story = {
  render: () => (
    <Screen>
      <Block title="Single Date Selection">
        <SingleDateSelection />
      </Block>
    </Screen>
  ),
}

/** Range selection stories. */
export const RangeDefault: Story = {
  render: () => (
    <Screen>
      <Block title="Range Selection">
        <RangeSelection />
      </Block>
    </Screen>
  ),
}

export const RangeSingleMonth: Story = {
  render: () => (
    <Screen>
      <Block title="Range Selection">
        <RangeSelection />
      </Block>
    </Screen>
  ),
}

/** Dropdown caption stories. */
export const DropdownSingle: Story = {
  render: () => (
    <Screen>
      <Block title="Month & Year Dropdowns">
        <DropdownCaption />
      </Block>
    </Screen>
  ),
}

export const DropdownRange: Story = {
  render: () => (
    <Screen>
      <Block title="Month & Year Dropdowns">
        <DropdownCaption />
      </Block>
    </Screen>
  ),
}

/** Week numbers stories. */
export const WeekNumbersSingle: Story = {
  render: () => (
    <Screen>
      <Block title="Week Numbers">
        <WeekNumbers />
      </Block>
    </Screen>
  ),
}

export const WeekNumbersRange: Story = {
  render: () => (
    <Screen>
      <Block title="Week Numbers">
        <WeekNumbers />
      </Block>
    </Screen>
  ),
}

/** Cell sizes stories. */
export const CellSizesDefault: Story = {
  render: () => (
    <Screen>
      <Block title="Cell Sizes">
        <CellSizes />
      </Block>
    </Screen>
  ),
}

export const CellSizesCompact: Story = {
  render: () => (
    <Screen>
      <Block title="Cell Sizes">
        <CellSizes />
      </Block>
    </Screen>
  ),
}

export const CellSizesLarge: Story = {
  render: () => (
    <Screen>
      <Block title="Cell Sizes">
        <CellSizes />
      </Block>
    </Screen>
  ),
}

export const CellSizesResponsive: Story = {
  render: () => (
    <Screen>
      <Block title="Cell Sizes">
        <CellSizes />
      </Block>
    </Screen>
  ),
}

/** Multiple months stories. */
export const MultipleTwo: Story = {
  render: () => (
    <Screen>
      <Block title="Multiple Months">
        <MultipleMonths />
      </Block>
    </Screen>
  ),
}

export const MultipleThree: Story = {
  render: () => (
    <Screen>
      <Block title="Multiple Months">
        <MultipleMonths />
      </Block>
    </Screen>
  ),
}

/** Disabled dates stories. */
export const DisabledWeekends: Story = {
  render: () => (
    <Screen>
      <Block title="Disabled Dates">
        <DisabledDates />
      </Block>
    </Screen>
  ),
}

export const DisabledPast: Story = {
  render: () => (
    <Screen>
      <Block title="Disabled Dates">
        <DisabledDates />
      </Block>
    </Screen>
  ),
}

export const DisabledSpecific: Story = {
  render: () => (
    <Screen>
      <Block title="Disabled Dates">
        <DisabledDates />
      </Block>
    </Screen>
  ),
}

/** RTL stories. */
export const RTLDefault: Story = {
  render: () => (
    <Screen>
      <Block title="RTL Support">
        <RTL />
      </Block>
    </Screen>
  ),
}

export const RTLRange: Story = {
  render: () => (
    <Screen>
      <Block title="RTL Support">
        <RTL />
      </Block>
    </Screen>
  ),
}

export const RTLDropdown: Story = {
  render: () => (
    <Screen>
      <Block title="RTL Support">
        <RTL />
      </Block>
    </Screen>
  ),
}

/** Input integration stories. */
export const InputControlled: Story = {
  render: () => (
    <Screen>
      <Block title="Input Integration">
        <InputIntegration />
      </Block>
    </Screen>
  ),
}

/** Navigation variants stories. */
export const NavGhost: Story = {
  render: () => (
    <Screen>
      <Block title="Navigation Button Variants">
        <NavigationVariants />
      </Block>
    </Screen>
  ),
}

export const NavOutline: Story = {
  render: () => (
    <Screen>
      <Block title="Navigation Button Variants">
        <NavigationVariants />
      </Block>
    </Screen>
  ),
}

export const NavSecondary: Story = {
  render: () => (
    <Screen>
      <Block title="Navigation Button Variants">
        <NavigationVariants />
      </Block>
    </Screen>
  ),
}

/** Only variants groupings. */
export const OnlySingle: Story = {
  render: () => (
    <Screen>
      <Block title="Single Date Selection">
        <SingleDateSelection />
      </Block>
    </Screen>
  ),
}

export const OnlyRange: Story = {
  render: () => (
    <Screen>
      <Block title="Range Selection">
        <RangeSelection />
      </Block>
    </Screen>
  ),
}

export const OnlyDropdown: Story = {
  render: () => (
    <Screen>
      <Block title="Month & Year Dropdowns">
        <DropdownCaption />
      </Block>
    </Screen>
  ),
}

export const OnlyWeekNumbers: Story = {
  render: () => (
    <Screen>
      <Block title="Week Numbers">
        <WeekNumbers />
      </Block>
    </Screen>
  ),
}

export const OnlyCellSizes: Story = {
  render: () => (
    <Screen>
      <Block title="Cell Sizes">
        <CellSizes />
      </Block>
    </Screen>
  ),
}

export const OnlyMultipleMonths: Story = {
  render: () => (
    <Screen>
      <Block title="Multiple Months">
        <MultipleMonths />
      </Block>
    </Screen>
  ),
}

export const OnlyDisabled: Story = {
  render: () => (
    <Screen>
      <Block title="Disabled Dates">
        <DisabledDates />
      </Block>
    </Screen>
  ),
}

export const OnlyRTL: Story = {
  render: () => (
    <Screen>
      <Block title="RTL Support">
        <RTL />
      </Block>
    </Screen>
  ),
}

export const OnlyInput: Story = {
  render: () => (
    <Screen>
      <Block title="Input Integration">
        <InputIntegration />
      </Block>
    </Screen>
  ),
}

export const OnlyNavVariants: Story = {
  render: () => (
    <Screen>
      <Block title="Navigation Button Variants">
        <NavigationVariants />
      </Block>
    </Screen>
  ),
}