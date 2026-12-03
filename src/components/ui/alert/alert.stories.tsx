import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Alert } from "./alert"
import { AlertProvider, AlertSlot, AlertViewport, useAlert } from "./"
import type { AlertVariant, AlertPosition } from "./alert-types"
import { Button } from "@/components/ui/button"
import type { ReactNode } from "react"

type PlaygroundArgs = {
  title?: string
  variant?: AlertVariant | null
  width?: "full" | "inline"
  icon?: boolean
  children?: ReactNode
  dismissible?: boolean
}

/**
 * DC design system — "13 / Alerts" board (DC DESIGN SYSTEM · V1.0).
 *
 * Radius 10 · Pad 12/14 · Title 13/600 · Desc 12/150% · Icon 16 · Gap 10
 * · Close 24 ghost · Action 36 · One corner slot — close or action, never both.
 *
 * A callout for user attention — icon, title, and one line of guidance, riding
 * the surface with a 1px line. One shell, four registers.
 */
const meta = {
  title: "UI/Alert",
  component: Alert,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A callout for user attention — icon, title, and one line of guidance, riding the surface with a 1px line. One shell, four registers.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["info", "success", "destructive", "caution"],
      description: "info is the default register.",
    },
    width: {
      control: "select",
      options: ["full", "inline"],
      description: "full rides the column; inline hugs content at max-w 520.",
    },
    icon: { control: "boolean" },
  },
  args: {
    title: "March run is locked",
    variant: "info",
    width: "full",
    icon: true,
    dismissible: true,
  },
} satisfies Meta<React.ComponentProps<typeof Alert> & { dismissible?: boolean; description?: ReactNode }>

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

function Row({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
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

/** Board shell — matches the Paper alert board layout. */
function Board({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-ground px-8 py-10 md:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col">
        <div className="flex items-center gap-2">
          <Caption>Component library — 13</Caption>
          <span className="font-body text-[10px] text-muted-foreground">·</span>
          <Caption>DC design system · V1.0</Caption>
        </div>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Alerts</h2>
        <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted">
          A callout for user attention — icon, title, and one line of guidance,
          riding the surface with a 1px line.
        </p>
        {children}
        <p className="mt-12 border-t border-border pt-6 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          Radius 10 · Pad 12/14 · Title 13/600 · Desc 12/150% · Icon 16 · Gap 10 ·
          Close 24 ghost · Action 36 · One corner slot
        </p>
      </div>
    </div>
  )
}

/** Anatomy rows from the Paper board. */
function Anatomy() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Icon, title, guidance" note="info · close visible">
        <Alert title="March run is locked">
          PF validation is in progress. Extending keeps the run open for two more days.
        </Alert>
      </Row>
      <Row label="Action corner" note="destructive · one corner slot — action wins">
        <Alert
          variant="destructive"
          title="EPF challan bounced"
          action={<Button size="sm">Fix now</Button>}
        >
          The account name does not match the PAN record. Fix it before the 15th to avoid
          interest.
        </Alert>
      </Row>
    </div>
  )
}

/** Build sheet — two-column table copied verbatim from Paper. */
function BuildSheet() {
  const rows: Array<[string, string]> = [
    ["SHELL", "flex row · gap 10 · pad 12/14 · r 10 · bg surface / danger-soft / accent-soft / copper-soft"],
    ["BORDER", "default --color-line · danger 35% · accent 35% · copper 35%"],
    ["ICON", "16 × 16 · stroke variant · top-aligned · gap 10 to content"],
    ["TITLE", "13 / 600 · --color-ink · variant color when tinted"],
    ["DESCRIPTION", "12 / 150% · --color-muted"],
    ["CLOSE", "24 × 24 · r 6 · ghost · icon 12 · --color-muted · top-right"],
    ["ACTION", "h 36 · r 10 · pad 16 · 13 / 600 · filled or outline · top-right"],
    ["WIDTH", "100% of column · inline = fit-content · max-w 520"],
    ["RULE", "one corner slot — close or action, never both"],
  ]
  return (
    <div className="border border-border rounded-lg">
      <table className="w-full text-left border-b border-border font-body text-xs">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="py-4 last:border-b-0">
              <td className="pr-4 font-semibold text-ink">{label}</td>
              <td className="text-muted">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Variants — one shell, four registers. */
function Variants() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[
        {
          label: "DEFAULT / INFO",
          note: "New feature available",
          children: (
            <Alert title="New feature available">
              Payroll reports can now be shared as a link. Enable it under organization settings.
            </Alert>
          ),
        },
        {
          label: "DESTRUCTIVE",
          note: "Payment failed",
          children: (
            <Alert variant="destructive" title="Payment failed">
              The EPF challan could not be processed. Check the bank account and retry.
            </Alert>
          ),
        },
        {
          label: "SUCCESS",
          note: "Aadhaar verified",
          children: (
            <Alert variant="success" title="Aadhaar verified">
              Account checks pass at the next payroll run.
            </Alert>
          ),
        },
        {
          label: "CAUTION",
          note: "ESI ceiling near",
          children: (
            <Alert variant="caution" title="ESI ceiling near">
              Gross is within ₹500 of the ESI limit for 2 employees this cycle.
            </Alert>
          ),
        },
      ].map((row) => (
        <div key={row.label} className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {row.label}
            </span>
            <span className="font-body text-[10px] text-muted-foreground">{row.note}</span>
          </div>
          {row.children}
        </div>
      ))}
    </div>
  )
}

/** Registers — every switch, side by side. */
function Registers() {
  const tiles: Array<{ label: string; note: string; children: ReactNode }> = [
    {
      label: "Icon on",
      note: "The icon leads the eye to the register.",
      children: <Alert title="March run is locked">PF validation is in progress.</Alert>,
    },
    {
      label: "Icon off",
      note: "Text-only — the title carries the register.",
      children: <Alert title="Text-only" icon={false}>No dismissal.</Alert>,
    },
    {
      label: "Close on",
      note: "Dismissable — the ghost X sits in the corner slot.",
      children: <Alert title="Dismissable" onClose={() => {}} />,
    },
    {
      label: "Close off",
      note: "Sticky guidance — no dismissal.",
      children: <Alert title="Sticky guidance">No dismissal.</Alert>,
    },
    {
      label: "Full width",
      note: "The alert rides the full column, above lists and forms.",
      children: <Alert title="Full width" width="full">This spans the column.</Alert>,
    },
    {
      label: "Inline",
      note: "Fit-content, capped at 520.",
      children: (
        <Alert title="Inline" width="inline" onClose={() => {}}>
          Fit-content, capped at 520.
        </Alert>
      ),
    },
    {
      label: "Title only",
      note: "No description.",
      children: <Alert title="Title only" />,
    },
    {
      label: "Description only",
      note: "No title.",
      children: <Alert>A single line of guidance with no heading.</Alert>,
    },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tiles.map((tile) => (
        <div key={tile.label} className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tile.label}
            </span>
            <span className="font-body text-[10px] text-muted-foreground">{tile.note}</span>
          </div>
          {tile.children}
        </div>
      ))}
    </div>
  )
}

/** Live triggers — proves any component can fire an alert. */
function LiveTriggers() {
  return (
    <AlertProvider>
      <AlertViewport />
      <div className="flex flex-col gap-4">
        <p className="font-body text-xs leading-4 text-muted">
          Click any button to fire an alert at that position. One trigger uses a 4s duration;
          the destructive trigger carries an action instead of a close button.
        </p>
        <div className="flex flex-wrap gap-3">
          {
            (
              [
                { position: "top-left", variant: "info" as AlertVariant, title: "Top-left alert" },
                { position: "top-right", variant: "success" as AlertVariant, title: "Top-right alert" },
                { position: "bottom-left", variant: "caution" as AlertVariant, title: "Bottom-left alert" },
                { position: "bottom-right", variant: "destructive" as AlertVariant, title: "Bottom-right alert" },
                { position: "below-header", variant: "info" as AlertVariant, title: "Below-header alert" },
                {
                  position: "below-secondary-header",
                  variant: "success" as AlertVariant,
                  title: "Below-secondary-header alert",
                },
              ] satisfies Array<{ position: AlertPosition; variant: AlertVariant; title: string }>
            ).map(({ position, variant, title }) => (
              <PositionButton
                key={position}
                position={position}
                variant={variant}
                title={title}
              />
            ))
          }
          <DurationButton />
          <ActionButton />
        </div>
        <AlertSlot />
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          AlertSlot dock — below secondary header
        </p>
      </div>
    </AlertProvider>
  )
}

function PositionButton({ position, variant, title }: { position: AlertPosition; variant: AlertVariant; title: string }) {
  const api = useAlert()
  return (
    <Button size="sm" variant="secondary" onClick={() => api.show({ position, variant, title })}>
      {position}
    </Button>
  )
}

function DurationButton() {
  const api = useAlert()
  return (
    <Button size="sm" variant="secondary" onClick={() => api.show({ title: "Timed alert", duration: 4000 })}>
      Timed (4s)
    </Button>
  )
}

function ActionButton() {
  const api = useAlert()
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={() =>
        api.show({
          variant: "destructive",
          title: "EPF challan bounced",
          action: <Button size="sm" variant="destructive">Retry</Button>,
        })
      }
    >
      Destructive + action
    </Button>
  )
}

function PlaygroundContent({ args }: { args: PlaygroundArgs }) {
  const [shown, setShown] = useState(false)
  const api = useAlert()
  return (
    <AlertProvider>
      <AlertViewport />
      <div className="flex flex-col gap-4 min-h-[300px]">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            const id = api.show({
              variant: args.variant ?? undefined,
              title: args.title ?? "",
              description: args.children,
            })
            setShown(true)
            setTimeout(() => api.dismiss(id), 6000)
          }}
        >
          Fire alert
        </Button>
        {shown && (
          <div className="flex flex-col gap-2">
            <Alert
              variant={args.variant ?? undefined}
              title={args.title ?? ""}
              width={args.width}
              icon={args.icon}
              onClose={args.dismissible ? () => {} : undefined}
            >
              {args.children}
            </Alert>
          </div>
        )}
      </div>
    </AlertProvider>
  )
}

/** Every variation on the light Paper board. */
export const Light: Story = {
  render: () => (
    <Board>
      <Block title="Anatomy · Alert"><Anatomy /></Block>
      <Block title="Spec · build sheet"><BuildSheet /></Block>
      <Block title="Variants — one shell, four registers">
        <p className="font-body text-xs leading-4 text-muted mb-4">
          Geometry never changes — variant swaps the soft fill, the border tint,
          the icon, and the title color. May take a filled action; the rest stay quiet.
        </p>
        <Variants />
      </Block>
      <Block title="Registers — every switch, side by side">
        <p className="font-body text-xs leading-4 text-muted mb-4">
          Icon and close are independent toggles. Full width rides the column;
          inline hugs content at max-w 520. Title and description each stand alone.
        </p>
        <Registers />
      </Block>
      <Block title="Live triggers">
        <LiveTriggers />
      </Block>
    </Board>
  ),
}

/** Every variation on the dark Paper board. */
export const Dark: Story = {
  render: () => (
    <div className="dark">
      <Board>
        <Block title="Anatomy · Alert"><Anatomy /></Block>
        <Block title="Spec · build sheet"><BuildSheet /></Block>
        <Block title="Variants — one shell, four registers">
          <Variants />
        </Block>
        <Block title="Registers — every switch, side by side">
          <Registers />
        </Block>
        <Block title="Live triggers">
          <LiveTriggers />
        </Block>
      </Board>
    </div>
  ),
}

/** Single alert driven by the controls panel. */
export const Playground: Story = {
  render: (args) => (
    <AlertProvider>
      <AlertViewport />
      <PlaygroundContent args={args as PlaygroundArgs} />
    </AlertProvider>
  ),
  argTypes: {
    children: { control: "text" },
  },
}
