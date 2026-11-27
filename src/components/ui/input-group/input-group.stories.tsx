import type { ReactNode } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Search, Mail, User, Calendar, ChevronDown, Copy, DollarSign, Euro, Settings, AlertCircle, CheckCircle } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea } from "./input-group"

/**
 * DC design system — "04 / Inputs" board (DC DESIGN SYSTEM · V1.0).
 *
 * Input groups allow composing inputs with addons (icons, text, buttons).
 * Height 40 · radius 10 · Inter 400 14 · border uses DC line color.
 *
 * Paper references — dark: https://app.paper.design/file/01M7SE5M3Z7CA7H8ZXZFCH5MBV/p-2-0/48V-1
 * light: https://app.paper.design/file/01M7SE5M3Z7CA7H8ZXZFCH5MBV/p-2-0/4K1-1
 * Every story renders in both registers — switch with the Theme toolbar.
 */
const meta = {
  title: "UI/Input Group",
  component: InputGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Composable input groups with icons, text prefixes/suffixes, and action buttons. Follows the 04 / Inputs board — height 40, radius 10, DC palette borders and backgrounds.",
      },
    },
  },
} satisfies Meta<typeof InputGroup>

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

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      {children}
      <Caption>{label}</Caption>
    </div>
  )
}

/** Leading icon addon (inline-start) — search, user, mail, etc. */
function LeadingIconAddon() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Search" note="Leading magnifier icon">
        <InputGroup className="w-80">
          <InputGroupInput placeholder="Search organizations…" />
          <InputGroupAddon align="inline-start">
            <Search aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Email" note="Leading mail icon">
        <InputGroup className="w-80">
          <InputGroupInput type="email" placeholder="email@company.com" />
          <InputGroupAddon align="inline-start">
            <Mail aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="User" note="Leading user icon">
        <InputGroup className="w-80">
          <InputGroupInput placeholder="Username" />
          <InputGroupAddon align="inline-start">
            <User aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Trailing icon addon (inline-end) — calendar, dropdown, actions. */
function TrailingIconAddon() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Date picker" note="Trailing calendar icon">
        <InputGroup className="w-80">
          <InputGroupInput defaultValue="01 Apr 2019" />
          <InputGroupAddon align="inline-end">
            <Calendar aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Dropdown" note="Trailing chevron for select-like">
        <InputGroup className="w-80">
          <InputGroupInput placeholder="Select currency" readOnly />
          <InputGroupAddon align="inline-end">
            <ChevronDown aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Copy action" note="Trailing copy icon button">
        <InputGroup className="w-80">
          <InputGroupInput defaultValue="sk_live_abc123xyz" readOnly />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="icon-xs" aria-label="Copy API key">
              <Copy aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Prefix/suffix text addons — currency, units, domain. */
function TextAddons() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Currency prefix" note="Dollar sign as inline-start text">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput type="number" placeholder="0.00" inputMode="decimal" />
        </InputGroup>
      </Row>
      <Row label="Currency suffix" note="USD as inline-end text">
        <InputGroup className="w-80">
          <InputGroupInput type="number" placeholder="0.00" inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>USD</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Multi-currency" note="Prefix + suffix for currency selector">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <InputGroupButton variant="ghost" size="xs">
              <DollarSign className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
          <InputGroupInput type="number" placeholder="0.00" inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="xs">
              <Euro className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="With unit" note="Characters suffix">
        <InputGroup className="w-80">
          <InputGroupInput type="number" placeholder="100" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>chars</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Action buttons inside input groups — submit, clear, dropdown. */
function ActionButtons() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Submit button" note="Primary action at inline-end">
        <InputGroup className="w-80">
          <InputGroupInput placeholder="Search organizations…" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="xs">Search</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Clear button" note="Ghost button to clear value">
        <InputGroup className="w-80">
          <InputGroupInput defaultValue="search query" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="icon-xs" aria-label="Clear">
              <Settings className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Dropdown trigger" note="Chevron button opens menu">
        <InputGroup className="w-80">
          <InputGroupInput placeholder="Select option" readOnly />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="icon-xs" aria-label="Open options">
              <ChevronDown aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Destructive action" note="Delete/remove at inline-end">
        <InputGroup className="w-80">
          <InputGroupInput defaultValue="item-to-delete" readOnly />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="destructive" size="icon-xs" aria-label="Delete">
              <AlertCircle className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Block alignments — addon above or below the input. */
function BlockAlignments() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Block start (header)" note="Addon above input — label or hint">
        <InputGroup className="w-80">
          <InputGroupAddon align="block-start">
            <InputGroupText>API Endpoint</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput placeholder="https://api.example.com/v1/" />
        </InputGroup>
      </Row>
      <Row label="Block end (footer)" note="Addon below input — character count, helper">
        <InputGroup className="w-80">
          <InputGroupTextarea placeholder="Enter description…" />
          <InputGroupAddon align="block-end">
            <InputGroupText>
              <span className="flex items-center gap-1">
                <CheckCircle className="size-3 text-emerald-600 dark:text-emerald-400" aria-hidden />
                120 / 500 characters
              </span>
            </InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Block start + end" note="Both header and footer addons">
        <InputGroup className="w-80">
          <InputGroupAddon align="block-start">
            <InputGroupText>Webhook URL</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput placeholder="https://your-app.com/webhook" />
          <InputGroupAddon align="block-end">
            <InputGroupText className="text-destructive">
              <span className="flex items-center gap-1">
                <AlertCircle className="size-3" aria-hidden />
                Must use HTTPS in production
              </span>
            </InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Combined compositions — multiple addons on both sides. */
function CombinedCompositions() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Prefix icon + suffix button" note="Leading icon, trailing action">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search…" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="icon-xs" aria-label="Filter">
              <Settings className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Prefix text + suffix text" note="Currency with unit">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <InputGroupText>₹</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput type="number" placeholder="0.00" inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>INR</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Prefix icon + suffix text" note="Email with domain hint">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <Mail aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="email" placeholder="name" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>@company.com</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="All sides" note="Icon, text, button combined">
        <InputGroup className="w-80">
          <InputGroupAddon align="inline-start">
            <DollarSign className="size-3.5" aria-hidden />
          </InputGroupAddon>
          <InputGroupAddon align="inline-start">
            <InputGroupText>USD</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput type="number" placeholder="0.00" inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="icon-xs" aria-label="Convert">
              <Settings className="size-3.5" aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** Textarea inside input groups — with footer addons. */
function TextareaGroups() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Textarea with char count" note="Block-end addon shows counter">
        <InputGroup className="w-80">
          <InputGroupTextarea placeholder="Write a note…" />
          <InputGroupAddon align="block-end">
            <InputGroupText>240 / 1000 characters</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Textarea with helper" note="Block-end helper text">
        <InputGroup className="w-80">
          <InputGroupTextarea placeholder="Description for payroll run" />
          <InputGroupAddon align="block-end">
            <InputGroupText>Visible to all organization members</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row label="Textarea with actions" note="Block-end action buttons">
        <InputGroup className="w-80">
          <InputGroupTextarea placeholder="Add internal note…" />
          <InputGroupAddon align="block-end">
            <div className="flex w-full justify-end gap-2">
              <InputGroupButton variant="ghost" size="xs">Cancel</InputGroupButton>
              <InputGroupButton size="xs">Save note</InputGroupButton>
            </div>
          </InputGroupAddon>
        </InputGroup>
      </Row>
    </div>
  )
}

/** States — default, filled, focused, disabled, invalid. */
function States() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Default" note="Empty, ready for input">
        <State label="Default">
          <InputGroup className="w-80">
            <InputGroupAddon align="inline-start">
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search…" />
          </InputGroup>
        </State>
      </Row>
      <Row label="Filled" note="Has value">
        <State label="Filled">
          <InputGroup className="w-80">
            <InputGroupAddon align="inline-start">
              <Mail aria-hidden />
            </InputGroupAddon>
            <InputGroupInput defaultValue="user@company.com" />
          </InputGroup>
        </State>
      </Row>
      <Row label="Focused" note="Ring uses accent color">
        <State label="Focused">
          <InputGroup className="w-80">
            <InputGroupAddon align="inline-start">
              <User aria-hidden />
            </InputGroupAddon>
            <InputGroupInput defaultValue="john_doe" autoFocus />
          </InputGroup>
        </State>
      </Row>
      <Row label="Disabled" note="Muted, non-interactive">
        <State label="Disabled">
          <InputGroup className="w-80" data-disabled>
            <InputGroupAddon align="inline-start">
              <DollarSign className="size-3.5" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput defaultValue="1,000.00" disabled />
            <InputGroupAddon align="inline-end">
              <InputGroupText>USD</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Invalid" note="Border dyes danger, ring danger/20">
        <State label="Invalid">
          <InputGroup className="w-80" data-slot="input-group" aria-invalid="true">
            <InputGroupAddon align="inline-start">
              <Mail aria-hidden />
            </InputGroupAddon>
            <InputGroupInput defaultValue="invalid-email" aria-invalid="true" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="destructive" size="icon-xs" aria-label="Error">
                <AlertCircle className="size-3.5" aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
    </div>
  )
}

/** Button size variants inside input groups. */
function ButtonSizes() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Icon XS (20×20)" note="Smallest icon button">
        <State label="icon-xs">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="ghost" size="icon-xs" aria-label="Search">
                <Search className="size-3.5" aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="XS (32 height)" note="Small text button">
        <State label="xs">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="xs">Go</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Icon SM (24×24)" note="Medium icon button">
        <State label="icon-sm">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="ghost" size="icon-sm" aria-label="Search">
                <Search className="size-4" aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="SM (36 height)" note="Standard small button">
        <State label="sm">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="sm">Search</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
    </div>
  )
}

/** Button variant variants inside input groups. */
function ButtonVariants() {
  return (
    <div className="flex flex-col gap-6">
      <Row label="Default (primary)" note="Primary action">
        <State label="default">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="xs">Search</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Secondary" note="Quiet action">
        <State label="secondary">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary" size="xs">Search</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Outline" note="Bordered quiet action">
        <State label="outline">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="outline" size="xs">Search</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Ghost" note="Text only, lowest weight">
        <State label="ghost">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Search…" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="ghost" size="xs">Search</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Destructive" note="Danger action">
        <State label="destructive">
          <InputGroup className="w-80">
            <InputGroupInput defaultValue="item-to-delete" readOnly />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="destructive" size="icon-xs" aria-label="Delete">
                <AlertCircle className="size-3.5" aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
      <Row label="Link" note="Inline navigation">
        <State label="link">
          <InputGroup className="w-80">
            <InputGroupInput placeholder="Enter URL" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="link" size="xs">Open</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </State>
      </Row>
    </div>
  )
}

/** Complete board with all variations. */
function Board() {
  return (
    <div className="min-h-screen w-full bg-background px-8 py-10 md:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col">
        <div className="flex items-center gap-2">
          <Caption>Component library — 04</Caption>
          <span className="font-body text-[10px] text-muted-foreground">·</span>
          <Caption>DC design system · V1.0</Caption>
        </div>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
          Input Groups
        </h2>
        <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted-foreground">
          Composable input fields with icons, text prefixes/suffixes, and action buttons. Height 40 · radius 10 · DC palette.
        </p>

        <Block title="Leading Icon Addons (inline-start)">
          <LeadingIconAddon />
        </Block>

        <Block title="Trailing Icon Addons (inline-end)">
          <TrailingIconAddon />
        </Block>

        <Block title="Text Addons — Prefix / Suffix">
          <TextAddons />
        </Block>

        <Block title="Action Buttons Inside Groups">
          <ActionButtons />
        </Block>

        <Block title="Block Alignments — Above / Below">
          <BlockAlignments />
        </Block>

        <Block title="Combined Compositions">
          <CombinedCompositions />
        </Block>

        <Block title="Textarea Groups">
          <TextareaGroups />
        </Block>

        <Block title="States">
          <States />
        </Block>

        <Block title="Button Sizes">
          <ButtonSizes />
        </Block>

        <Block title="Button Variants">
          <ButtonVariants />
        </Block>

        <p className="mt-12 border-t border-border pt-6 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Height 40 · Radius 10 · DC palette borders · Composable with InputGroupAddon align: inline-start | inline-end | block-start | block-end
        </p>
      </div>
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

/** Single interactive group driven by controls panel. */
export const Playground: Story = {
  render: () => (
    <div className="flex min-h-52 items-center justify-center bg-background p-10">
      <InputGroup className="w-80">
        <InputGroupAddon align="inline-start">
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search organizations…" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="ghost" size="icon-xs" aria-label="Filter">
            <Settings className="size-3.5" aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
}

export const OnlyLeadingIcons: Story = {
  render: () => (
    <Screen>
      <Block title="Leading Icon Addons (inline-start)">
        <LeadingIconAddon />
      </Block>
    </Screen>
  ),
}

export const OnlyTrailingIcons: Story = {
  render: () => (
    <Screen>
      <Block title="Trailing Icon Addons (inline-end)">
        <TrailingIconAddon />
      </Block>
    </Screen>
  ),
}

export const OnlyTextAddons: Story = {
  render: () => (
    <Screen>
      <Block title="Text Addons — Prefix / Suffix">
        <TextAddons />
      </Block>
    </Screen>
  ),
}

export const OnlyActionButtons: Story = {
  render: () => (
    <Screen>
      <Block title="Action Buttons Inside Groups">
        <ActionButtons />
      </Block>
    </Screen>
  ),
}

export const OnlyBlockAlignments: Story = {
  render: () => (
    <Screen>
      <Block title="Block Alignments — Above / Below">
        <BlockAlignments />
      </Block>
    </Screen>
  ),
}

export const OnlyCombined: Story = {
  render: () => (
    <Screen>
      <Block title="Combined Compositions">
        <CombinedCompositions />
      </Block>
    </Screen>
  ),
}

export const OnlyTextareaGroups: Story = {
  render: () => (
    <Screen>
      <Block title="Textarea Groups">
        <TextareaGroups />
      </Block>
    </Screen>
  ),
}

export const OnlyStates: Story = {
  render: () => (
    <Screen>
      <Block title="States">
        <States />
      </Block>
    </Screen>
  ),
}

export const OnlyButtonSizes: Story = {
  render: () => (
    <Screen>
      <Block title="Button Sizes">
        <ButtonSizes />
      </Block>
    </Screen>
  ),
}

export const OnlyButtonVariants: Story = {
  render: () => (
    <Screen>
      <Block title="Button Variants">
        <ButtonVariants />
      </Block>
    </Screen>
  ),
}