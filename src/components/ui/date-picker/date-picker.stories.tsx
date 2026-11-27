import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ReactNode } from "react"
import { arSA } from "react-day-picker/locale"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

import {
  DatePickerInput,
  datePickerCalendarProps,
  datePickerPanelClasses,
  datePickerPreviewClassNames,
} from "./date-picker"

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * Sections: Single date · Range · Date of birth · Input · RTL. The Time and
 * Natural-language sections of the board are separate primitives (time picker
 * · chrono input), not part of this field component.
 *
 * Spec: field 42 · radius 10 · panel radius 14 · cell 34 · day grid Inter 13
 * · today = copper ring · selected = accent fill.
 */
const meta = {
  title: "UI/DatePicker",
  component: DatePickerInput,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Date picker field — a field-styled or typeable trigger opening a calendar panel. Board sections: single date, range, date of birth (dropdowns, no future dates), typed input with grid preview, and RTL.",
      },
    },
  },
  argTypes: {
    trigger: {
      control: "radio",
      options: ["field", "input"],
      description:
        "field = button trigger (Single date) · input = typeable dd/mm/yyyy (Input).",
    },
    mode: {
      control: "radio",
      options: ["single", "range"],
      description: "single = one day · range = start/end, endpoints solid.",
    },
    numberOfMonths: { control: "number", min: 1, max: 12 },
    captionLayout: {
      control: "radio",
      options: ["label", "dropdown"],
      description:
        "dropdown = month and year dropdowns in the caption (Date of birth).",
    },
    disableFuture: {
      control: "boolean",
      description: "Future dates never offered — the Date of birth behavior.",
    },
    dir: { control: "radio", options: ["ltr", "rtl"] },
  },
  args: {
    trigger: "field",
    mode: "single",
    numberOfMonths: 1,
    captionLayout: "label",
    disableFuture: false,
    dir: "ltr",
  },
} satisfies Meta<typeof DatePickerInput>

export default meta
type Story = StoryObj<typeof meta>

function Caption({ children }: { children: ReactNode }) {
  return (
    <span className="font-body text-[10px] font-semibold uppercase leading-3 tracking-[0.08em] text-muted-foreground">
      {children}
    </span>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
      {children}
    </h3>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 flex flex-col gap-2">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </section>
  )
}

function Row({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <div className="grid gap-5 border-b border-border py-7 last:border-b-0 md:grid-cols-[240px_1fr] md:items-center">
      <div className="flex flex-col gap-1">
        <span className="font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.14em] text-foreground">
          {label}
        </span>
        <span className="font-body text-xs leading-4 text-muted-foreground">
          {note}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

/** Board demo — trigger with its panel open 8px below (28 / Date pickers). */
function Demo({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <Caption>Open state</Caption>
    </div>
  )
}

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-background px-8 py-10 md:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col">{children}</div>
    </div>
  )
}

const SECTIONS = {
  single: {
    title: "Single date",
    note: "Trigger styled as a field · calendar opens below · one day, one click",
  },
  range: {
    title: "Range",
    note: "First click sets start · second sets end · endpoints solid, interior tinted",
  },
  dob: {
    title: "Date of birth",
    note: "Month and year dropdowns in the caption · future dates never offered",
  },
  input: {
    title: "Input",
    note: "Type dd/mm/yyyy or open the calendar · typed value previews in the grid",
  },
  rtl: {
    title: "RTL",
    note: "Mirrored panel for Arabic and Urdu locales · next moves to the left",
  },
} as const

/** "Single date" — field trigger, one day, one click. */
function SingleDemo() {
  const today = new Date()
  return (
    <Demo>
      <DatePickerInput defaultDate={today} />
      <div className={cn(datePickerPanelClasses, "w-72")}>
        <Calendar
          {...datePickerCalendarProps}
          mode="single"
          selected={today}
          month={today}
        />
      </div>
    </Demo>
  )
}

/** "Range" — endpoints solid, interior tinted. */
function RangeDemo() {
  const range: DateRange = {
    from: new Date(2026, 10, 3),
    to: new Date(2026, 10, 14),
  }
  return (
    <Demo>
      <DatePickerInput mode="range" defaultRange={range} />
      <div className={cn(datePickerPanelClasses, "w-72")}>
        <Calendar
          {...datePickerCalendarProps}
          mode="range"
          selected={range}
          month={new Date(2026, 10, 1)}
        />
      </div>
    </Demo>
  )
}

/** "Date of birth" — dropdowns in the caption, future dates never offered. */
function DateOfBirthDemo() {
  const date = new Date(1994, 7, 14)
  return (
    <Demo>
      <DatePickerInput
        captionLayout="dropdown"
        disableFuture
        defaultDate={date}
      />
      <div className={cn(datePickerPanelClasses, "w-72")}>
        <Calendar
          {...datePickerCalendarProps}
          mode="single"
          captionLayout="dropdown"
          selected={date}
          month={new Date(1994, 7, 1)}
          disabled={{ after: new Date() }}
        />
      </div>
    </Demo>
  )
}

/** "Input" — typed dd/mm/yyyy previews in the grid. */
function InputDemo() {
  return (
    <Demo>
      <DatePickerInput trigger="input" defaultValue="12/11/2026" />
      <div className={cn(datePickerPanelClasses, "w-72")}>
        <Calendar
          {...datePickerCalendarProps}
          mode="single"
          month={new Date(2026, 10, 1)}
          modifiers={{ preview: new Date(2026, 10, 12) }}
          modifiersClassNames={datePickerPreviewClassNames}
        />
      </div>
    </Demo>
  )
}

/** "RTL" — mirrored panel for Arabic and Urdu locales. */
function RTLDemo() {
  const today = new Date()
  return (
    <Demo>
      <DatePickerInput dir="rtl" locale={arSA} defaultDate={today} />
      <div className={cn(datePickerPanelClasses, "w-72")}>
        <Calendar
          {...datePickerCalendarProps}
          mode="single"
          locale={arSA}
          dir="rtl"
          selected={today}
          month={today}
        />
      </div>
    </Demo>
  )
}

/** Section wrapper shared by the board and the individual stories. */
function Section({ id, children }: { id: keyof typeof SECTIONS; children: ReactNode }) {
  return (
    <Block title={SECTIONS[id].title}>
      <Row label={SECTIONS[id].title} note={SECTIONS[id].note}>
        {children}
      </Row>
    </Block>
  )
}

/** Full board showing every section of "28 / Date pickers". */
function Board() {
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Caption>Component library — 16</Caption>
        <span className="font-body text-[10px] text-muted-foreground">·</span>
        <Caption>DC design system · V1.0</Caption>
      </div>
      <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
        Date pickers
      </h2>
      <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted-foreground">
        A field that opens a calendar — composed from the popover and calendar
        primitives. Time and natural-language pickers are separate primitives.
      </p>

      <Section id="single">
        <SingleDemo />
      </Section>
      <Section id="range">
        <RangeDemo />
      </Section>
      <Section id="dob">
        <DateOfBirthDemo />
      </Section>
      <Section id="input">
        <InputDemo />
      </Section>
      <Section id="rtl">
        <RTLDemo />
      </Section>

      <p className="mt-12 border-t border-border pt-6 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Field 42 · Radius 10 · Panel radius 14 · Cell 34 · Day grid Inter 13 ·
        Today = copper ring · Selected = accent fill
      </p>
    </Screen>
  )
}

/** Every section on the light Paper board. */
export const Light: Story = {
  render: () => <Board />,
}

/** Every section on the dark Paper board. */
export const Dark: Story = {
  render: () => (
    <div className="dark">
      <Board />
    </div>
  ),
}

/** Interactive date picker driven by controls. */
export const Playground: Story = {
  render: (args) => (
    <div className="flex min-h-52 items-center justify-center bg-background p-10">
      <DatePickerInput {...args} />
    </div>
  ),
}

/** Board section — Single date. */
export const SingleDate: Story = {
  render: () => (
    <Screen>
      <Section id="single">
        <SingleDemo />
      </Section>
    </Screen>
  ),
}

/** Board section — Range. */
export const Range: Story = {
  render: () => (
    <Screen>
      <Section id="range">
        <RangeDemo />
      </Section>
    </Screen>
  ),
}

/** Board section — Date of birth. */
export const DateOfBirth: Story = {
  render: () => (
    <Screen>
      <Section id="dob">
        <DateOfBirthDemo />
      </Section>
    </Screen>
  ),
}

/** Board section — Input. */
export const Input: Story = {
  render: () => (
    <Screen>
      <Section id="input">
        <InputDemo />
      </Section>
    </Screen>
  ),
}

/** Board section — RTL. */
export const RTL: Story = {
  render: () => (
    <Screen>
      <Section id="rtl">
        <RTLDemo />
      </Section>
    </Screen>
  ),
}
