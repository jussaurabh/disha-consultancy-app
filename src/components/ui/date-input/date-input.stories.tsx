import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { DateInput, DateInputSegment } from "./date-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/**
 * DC design system — "04 / Inputs" board applied to @ui-sdk/react/date-input.
 *
 * Every ui-sdk docs variation: empty placeholder, time granularity, min/max,
 * unavailable matchers, locale order (en-GB, de-DE, ja-JP), disabled and
 * read-only, controlled value, custom segment separators. The DC Field family
 * is layout-only, so each DateInput carries its own aria-label to name the
 * group; a ui-sdk Field would wire a real label to the first segment.
 */
const meta = {
  title: "UI/Date Input",
  component: DateInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Segmented date field over @ui-sdk/react/date-input — one spinbutton per part in the locale's order. Type 11042026, step with ArrowUp/Down, paste a whole date. Renders on the 04/Inputs 42px field shell; invalid (out of range or unavailable) dyes the border destructive via data-invalid.",
      },
    },
  },
} satisfies Meta<typeof DateInput>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  name: "Filled",
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Start date</FieldLabel>
        <DateInput aria-label="Start date" defaultValue="2026-11-02" />
      </Field>
    </div>
  ),
}

export const Empty: Story = {
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Start date</FieldLabel>
        <DateInput aria-label="Start date" />
      </Field>
    </div>
  ),
}

export const DateTime: Story = {
  name: "Date and time",
  render: () => (
    <div className="w-80">
      <Field>
        <FieldLabel>Departure</FieldLabel>
        <DateInput
          aria-label="Departure"
          granularity="minute"
          defaultValue="2026-11-02T14:30"
        />
      </Field>
    </div>
  ),
}

export const MinMax: Story = {
  name: "Min / max bounds",
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Check-in</FieldLabel>
        <DateInput
          aria-label="Check-in"
          min="2026-01-01"
          max="2026-12-31"
          defaultValue="2026-06-15"
        />
        <FieldDescription>Any day in 2026.</FieldDescription>
      </Field>
    </div>
  ),
}

export const Unavailable: Story = {
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Delivery date</FieldLabel>
        <DateInput
          aria-label="Delivery date"
          defaultValue="2026-11-02"
          unavailable={{ weekday: [0, 6] }}
        />
        <FieldDescription>We deliver Monday to Friday.</FieldDescription>
      </Field>
    </div>
  ),
}

export const Locales: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-5">
      <Field>
        <FieldLabel>Date (en-GB)</FieldLabel>
        <DateInput aria-label="Date" locale="en-GB" defaultValue="2026-11-02" />
      </Field>
      <Field>
        <FieldLabel>Datum (de-DE)</FieldLabel>
        <DateInput aria-label="Datum" locale="de-DE" defaultValue="2026-11-02" />
      </Field>
      <Field>
        <FieldLabel>日付 (ja-JP)</FieldLabel>
        <DateInput aria-label="日付" locale="ja-JP" defaultValue="2026-11-02" />
      </Field>
    </div>
  ),
}

export const DisabledReadOnly: Story = {
  name: "Disabled & read-only",
  render: () => (
    <div className="flex items-start gap-6">
      <div className="w-64">
        <Field>
          <FieldLabel>Disabled</FieldLabel>
          <DateInput aria-label="Disabled" defaultValue="2026-11-02" disabled />
        </Field>
      </div>
      <div className="w-64">
        <Field>
          <FieldLabel>Read-only</FieldLabel>
          <DateInput aria-label="Read-only" defaultValue="2026-11-02" readOnly />
        </Field>
      </div>
    </div>
  ),
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>("2026-11-02")
    return (
      <div className="flex w-72 flex-col items-start gap-3">
        <Field className="w-full">
          <FieldLabel>Due date</FieldLabel>
          <DateInput
            aria-label="Due date"
            value={value}
            onValueChange={(next) => setValue(next)}
          />
        </Field>
        <button
          type="button"
          onClick={() => setValue(null)}
          className="font-body text-sm text-primary underline-offset-4 hover:underline"
        >
          Clear
        </button>
        <output className="font-body text-sm text-muted-foreground">
          Value: {JSON.stringify(value)}
        </output>
      </div>
    )
  },
}

export const CustomSeparators: Story = {
  name: "Custom separators",
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Start date</FieldLabel>
        <DateInput aria-label="Start date" defaultValue="2026-11-02">
          {({ segments }) =>
            segments.map((segment) =>
              segment.editable ? (
                <DateInputSegment key={segment.key} segment={segment} />
              ) : (
                <DateInputSegment key={segment.key} segment={segment}>
                  –
                </DateInputSegment>
              ),
            )
          }
        </DateInput>
      </Field>
    </div>
  ),
}
