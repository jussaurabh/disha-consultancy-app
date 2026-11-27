import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { DatePickerValue } from "@ui-sdk/react/date-picker"
import { CalendarDefault } from "@/components/ui/calendar"
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerSegmented,
  DatePickerTrigger,
} from "./date-picker"

/**
 * DC design system — "28 / Date pickers" board (DC DESIGN SYSTEM · V1.0).
 *
 * Every ui-sdk docs variation: default field + popup, format hint, range with
 * two months and a custom anchor, presets, min/max + unavailable matchers,
 * locale, clear, disabled/read-only, closeOnSelect, dismissible ranges and
 * controlled state. The popup is DatePickerContent (the primitive's own top
 * layer popup) — no Popover is involved. Stories pin today="2026-10-16" and
 * defaultMonth="2026-10" so the starting month is deterministic.
 */
const meta = {
  title: "UI/Date Picker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Text field + calendar popup over @ui-sdk/react/date-picker. Type a date (locale order, ISO, month names all parse on Enter or blur) or open the calendar. Bare <DatePicker /> renders field row, hint and calendar; pass `label` to name its input(s). The panel is the Paper popup (min-w 288, p-3, rounded-xl, border-line, shadow-md) around the styled calendar. DatePickerSegmented swaps the text field for a live segmented DateInput, linked both ways with the calendar.",
      },
    },
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: () => (
    <DatePicker
      label="Due date"
      today="2026-10-16"
      defaultMonth="2026-10"
      defaultValue="2026-10-16"
    />
  ),
}

export const HintExample: Story = {
  name: "Format hint",
  render: () => (
    <DatePicker today="2026-10-16" defaultMonth="2026-10" defaultValue="2026-10-16">
      <div data-slot="date-picker-field" className="flex items-center gap-1">
        <DatePickerInput aria-label="Due date" />
        <DatePickerTrigger />
      </div>
      <DatePickerHint className="mt-1.5">
        {(state) => `Like ${state.example}`}
      </DatePickerHint>
      <DatePickerContent>
        <CalendarDefault months={1} />
      </DatePickerContent>
    </DatePicker>
  ),
}

export const Range: Story = {
  name: "Range · two months",
  render: () => {
    const [field, setField] = React.useState<HTMLElement | null>(null)
    return (
      <DatePicker
        mode="range"
        months={2}
        pageBy="page"
        monthFormat="short"
        today="2026-10-16"
        defaultMonth="2026-10"
        defaultValue={["2026-10-12", "2026-11-06"]}
      >
        <div
          data-slot="date-picker-field"
          ref={setField}
          className="flex items-center gap-1"
        >
          <DatePickerInput aria-label="Check in" placeholder="Check in" />
          <span
            aria-hidden="true"
            className="font-body text-sm leading-[18px] text-muted-foreground"
          >
            –
          </span>
          <DatePickerInput end aria-label="Check out" placeholder="Check out" />
          <DatePickerTrigger />
        </div>
        <DatePickerContent anchor={field} align="center">
          <CalendarDefault months={2} />
        </DatePickerContent>
      </DatePicker>
    )
  },
}

export const Presets: Story = {
  name: "Range presets",
  render: () => (
    <DatePicker mode="range" today="2026-10-16" defaultMonth="2026-10">
      <div data-slot="date-picker-field" className="flex items-center gap-1">
        <DatePickerInput aria-label="Check in" placeholder="Check in" />
        <span
          aria-hidden="true"
          className="font-body text-sm leading-[18px] text-muted-foreground"
        >
          –
        </span>
        <DatePickerInput end aria-label="Check out" placeholder="Check out" />
        <DatePickerTrigger />
      </div>
      <DatePickerContent>
        <CalendarDefault months={1} />
        <div className="mt-2 flex flex-wrap gap-1 border-t border-line pt-2">
          <DatePickerPreset value={["2026-10-10", "2026-10-16"]}>
            Last 7 Days
          </DatePickerPreset>
          <DatePickerPreset value={["2026-09-17", "2026-10-16"]}>
            Last 30 Days
          </DatePickerPreset>
          <DatePickerPreset value={["2026-10-01", "2026-10-31"]}>
            This Month
          </DatePickerPreset>
        </div>
      </DatePickerContent>
    </DatePicker>
  ),
}

export const MinMaxUnavailable: Story = {
  name: "Min / max + unavailable",
  render: () => (
    <DatePicker
      label="Delivery date"
      today="2026-10-16"
      defaultMonth="2026-10"
      defaultValue="2026-10-16"
      min="2026-10-05"
      max="2026-11-20"
      unavailable={[{ weekday: [0, 6] }]}
    />
  ),
}

export const LocaleGerman: Story = {
  name: "Locale · German",
  render: () => (
    <DatePicker
      label="Fälligkeitsdatum"
      today="2026-10-16"
      defaultMonth="2026-10"
      defaultValue="2026-10-16"
      locale="de-DE"
    />
  ),
}

export const Clear: Story = {
  name: "Clear button",
  render: () => (
    <DatePicker today="2026-10-16" defaultMonth="2026-10" defaultValue="2026-10-16">
      <div data-slot="date-picker-field" className="flex items-center gap-1">
        <DatePickerInput aria-label="Due date" />
        <DatePickerClear aria-label="Clear date" />
        <DatePickerTrigger />
      </div>
      <DatePickerHint className="mt-1.5" />
      <DatePickerContent>
        <CalendarDefault months={1} />
      </DatePickerContent>
    </DatePicker>
  ),
}

export const DisabledReadOnly: Story = {
  name: "Disabled & read-only",
  render: () => (
    <div className="flex items-start gap-6">
      <DatePicker
        label="Disabled"
        today="2026-10-16"
        defaultValue="2026-10-16"
        disabled
      />
      <DatePicker
        label="Read-only"
        today="2026-10-16"
        defaultValue="2026-10-16"
        readOnly
      />
    </div>
  ),
}

export const StayOpen: Story = {
  name: "Stays open on select",
  render: () => (
    <DatePicker
      label="Pick a day"
      today="2026-10-16"
      defaultMonth="2026-10"
      defaultValue="2026-10-16"
      closeOnSelect={false}
    />
  ),
}

export const DismissibleRange: Story = {
  name: "Range held open until complete",
  render: () => {
    const [value, setValue] = React.useState<DatePickerValue>(null)
    const [asking, setAsking] = React.useState(false)
    return (
      <DatePicker
        mode="range"
        today="2026-10-16"
        defaultMonth="2026-10"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setAsking(false)
        }}
        onOpenChange={(open) => open && setAsking(false)}
        dismissible={value !== null}
        onDismissAttempt={() => setAsking(true)}
      >
        <div data-slot="date-picker-field" className="flex items-center gap-1">
          <DatePickerInput aria-label="Check in" placeholder="Check in" />
          <span
            aria-hidden="true"
            className="font-body text-sm leading-[18px] text-muted-foreground"
          >
            –
          </span>
          <DatePickerInput end aria-label="Check out" placeholder="Check out" />
          <DatePickerTrigger />
        </div>
        <DatePickerContent>
          <CalendarDefault months={1} />
          {asking && (
            <p role="alert" className="mt-2 font-body text-xs text-destructive">
              Pick a check-out date to finish your stay.
            </p>
          )}
        </DatePickerContent>
      </DatePicker>
    )
  },
}

export const SegmentedInput: Story = {
  name: "Segmented input · linked",
  render: () => {
    const [value, setValue] = React.useState<DatePickerValue>(null)
    return (
      <div className="flex w-72 flex-col items-start gap-3">
        <DatePickerSegmented
          label="Due date"
          className="w-full"
          today="2026-10-16"
          defaultMonth="2026-10"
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

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState<DatePickerValue>("2026-10-16")
    return (
      <div className="flex flex-col items-start gap-3">
        <DatePicker
          label="Due date"
          today="2026-10-16"
          defaultMonth="2026-10"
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
