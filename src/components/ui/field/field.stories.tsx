import { useState, type ReactNode } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  FieldLabel,
} from "./field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

/**
 * DC design system — "04 / Inputs", "05 / Select fields" & "06 / Radio Group"
 * boards (DC DESIGN SYSTEM · V1.0).
 *
 * Variants mirror the shadcn/ui Field docs:
 * input · textarea · select · slider · checkbox · radio · switch ·
 * choice card · field group · fieldsets · separator · error ·
 * responsive · horizontal · RTL.
 *
 * Color tokens: bg-field, border-line, bg-surface-pressed (hover),
 * text-ink, text-muted-foreground, text-destructive, accent / accent-soft,
 * copper (required asterisk).
 */
const meta = {
  title: "UI/Field",
  component: Field,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Field family composes accessible form fields from smaller primitives. " +
          "Core wrapper: Field → FieldContent → {FieldLabel, FieldTitle, FieldDescription}. " +
          "Grouping: FieldGroup stacks Fields; FieldSet + FieldLegend for semantic groups. " +
          "Separation: FieldSeparator between sections. Validation: FieldError for messages. " +
          "Orientations: vertical (default), horizontal, responsive (container-query). " +
          "Variants: input, textarea, select, slider, checkbox, radio, switch, choice cards.",
      },
    },
  },
  argTypes: {
    orientation: {
      control: "radio",
      options: ["vertical", "horizontal", "responsive"],
      description: "Layout orientation — vertical (mobile-first), horizontal, or responsive.",
    },
  },
  args: {
    orientation: "vertical",
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

/* ──────────────────────────────  Frame  ────────────────────────────── */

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

function Row({
  label,
  note,
  children,
}: {
  label: string
  note?: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-5 border-b border-line py-7 last:border-b-0 md:grid-cols-[240px_1fr] md:items-center">
      <div className="flex flex-col gap-1">
        <span className="font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.14em] text-foreground">
          {label}
        </span>
        {note ? (
          <span className="font-body text-xs leading-4 text-muted-foreground">{note}</span>
        ) : null}
      </div>
      <div className="flex flex-wrap items-start gap-6">{children}</div>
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

/* ──────────────────────────  01 · Input  ──────────────────────────── */

function InputVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Default" note="Label · input · helper text">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="in-default" required>
              Company name
            </FieldLabel>
            <Input id="in-default" placeholder="e.g. Sri Venkateswara Textiles" />
            <FieldDescription>
              The registered legal name — shown across payroll documents.
            </FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Filled" note="Value entered — helper persists">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="in-filled" required>
              Company name
            </FieldLabel>
            <Input id="in-filled" defaultValue="Sri Venkateswara Textiles Pvt Ltd" />
            <FieldDescription>
              The registered legal name — shown across payroll documents.
            </FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Disabled" note="Label and control dim together">
        <div className="w-full" data-disabled="true">
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="in-disabled" required>
                CIN
              </FieldLabel>
              <Input id="in-disabled" defaultValue="CNO-2019-4471" disabled />
              <FieldDescription>
                Corporate Identification Number — locked by superadmin.
              </FieldDescription>
            </FieldContent>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ─────────────────────────  02 · Textarea  ────────────────────────── */

function TextareaVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Default" note="Label · textarea · helper text">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="ta-default" required>
              Onboarding notes
            </FieldLabel>
            <Textarea
              id="ta-default"
              placeholder="Anything the payroll team should know…"
              rows={3}
            />
            <FieldDescription>
              Internal notes visible to consultants and superadmins only.
            </FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Disabled" note="Multi-line control sinks to the ground fill">
        <div className="w-full" data-disabled="true">
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="ta-disabled">Audit trail</FieldLabel>
              <Textarea
                id="ta-disabled"
                defaultValue="Cycle locked by superadmin on 12 Mar 2026."
                rows={3}
                disabled
              />
            </FieldContent>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ──────────────────────────  03 · Select  ─────────────────────────── */

function SelectVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Default" note="Trigger matches the 42px field shell">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="se-default" required>
              Department
            </FieldLabel>
            <Select defaultValue="engineering">
              <SelectTrigger id="se-default">
                <SelectValue placeholder="Choose department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="hr">Human Resources</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
              </SelectContent>
            </Select>
            <FieldDescription>Primary department for this employee.</FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Placeholder" note="No value chosen yet">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="se-empty" required>
              Pay frequency
            </FieldLabel>
            <Select>
              <SelectTrigger id="se-empty">
                <SelectValue placeholder="Choose frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </FieldContent>
        </Field>
      </Row>
    </div>
  )
}

/* ──────────────────────────  04 · Slider  ─────────────────────────── */

function SliderVariant() {
  const [single, setSingle] = useState([30])
  const [range, setRange] = useState([20000, 60000])

  return (
    <div className="flex flex-col">
      <Row label="Single value" note="FieldTitle · slider · live value in the helper">
        <Field>
          <FieldTitle>Notice period</FieldTitle>
          <Slider
            value={single}
            onValueChange={setSingle}
            max={90}
            step={5}
            aria-label="Notice period in days"
          />
          <FieldDescription>
            Employees serve <span className="font-semibold text-ink">{single[0]} days</span> after
            resignation.
          </FieldDescription>
        </Field>
      </Row>
      <Row label="Range" note="Two thumbs — salary band">
        <Field>
          <FieldTitle>Salary band</FieldTitle>
          <Slider
            value={range}
            onValueChange={setRange}
            min={10000}
            max={200000}
            step={5000}
            aria-label="Salary band"
          />
          <FieldDescription>
            <span className="font-semibold text-ink">
              ₹{range[0].toLocaleString("en-IN")} – ₹{range[1].toLocaleString("en-IN")}
            </span>{" "}
            per month.
          </FieldDescription>
        </Field>
      </Row>
      <Row label="Disabled" note="Track and thumbs sink to 50%">
        <div className="w-full" data-disabled="true">
          <Field>
            <FieldTitle>Statutory bonus cap</FieldTitle>
            <Slider defaultValue={[60]} max={100} disabled aria-label="Statutory bonus cap" />
            <FieldDescription>Locked by the organization policy.</FieldDescription>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ─────────────────────────  05 · Checkbox  ────────────────────────── */

function CheckboxVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Default" note="Checkbox inside FieldLabel — the whole row clicks">
        <Field>
          <FieldLabel htmlFor="cb-auto">
            <Checkbox id="cb-auto" defaultChecked />
            Auto-run payroll
          </FieldLabel>
        </Field>
      </Row>
      <Row label="With description" note="Horizontal — control left, content right">
        <Field orientation="horizontal">
          <Checkbox id="cb-mail" defaultChecked />
          <FieldContent>
            <FieldLabel htmlFor="cb-mail">Email notifications</FieldLabel>
            <FieldDescription>
              Receive payroll run summaries and failure alerts via email.
            </FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Disabled" note="Control and label dim together">
        <div data-disabled="true">
          <Field orientation="horizontal">
            <Checkbox id="cb-locked" defaultChecked disabled />
            <FieldContent>
              <FieldLabel htmlFor="cb-locked">Locked by superadmin</FieldLabel>
              <FieldDescription>Only a superadmin can change this setting.</FieldDescription>
            </FieldContent>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ─────────────────────────  06 · Radio  ───────────────────────────── */

function RadioVariant() {
  return (
    <div className="flex flex-col">
      <Row label="List" note="FieldSet · FieldLegend · RadioGroup of Fields">
        <FieldSet className="w-full">
          <FieldLegend variant="label">Pay frequency</FieldLegend>
          <FieldDescription>How often payroll runs — one choice per organization.</FieldDescription>
          <RadioGroup defaultValue="monthly">
            <Field orientation="horizontal">
              <RadioGroupItem value="monthly" id="rg-monthly" />
              <FieldLabel htmlFor="rg-monthly">Monthly</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="quarterly" id="rg-quarterly" />
              <FieldLabel htmlFor="rg-quarterly">Quarterly</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="yearly" id="rg-yearly" />
              <FieldLabel htmlFor="rg-yearly">Yearly</FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
      </Row>
      <Row label="With descriptions" note="Each option carries its own helper">
        <FieldSet className="w-full">
          <FieldLegend variant="label">Tax regime</FieldLegend>
          <RadioGroup defaultValue="new">
            <Field orientation="horizontal">
              <RadioGroupItem value="new" id="rg-new" />
              <FieldContent>
                <FieldLabel htmlFor="rg-new">New regime</FieldLabel>
                <FieldDescription>
                  Lower slabs, no exemptions — the default for new employees.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="old" id="rg-old" />
              <FieldContent>
                <FieldLabel htmlFor="rg-old">Old regime</FieldLabel>
                <FieldDescription>
                  Higher slabs with HRA, 80C and other exemptions.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="legacy" id="rg-legacy" disabled />
              <FieldContent>
                <FieldLabel htmlFor="rg-legacy">Legacy regime</FieldLabel>
                <FieldDescription>Closed to new enrollments.</FieldDescription>
              </FieldContent>
            </Field>
          </RadioGroup>
        </FieldSet>
      </Row>
    </div>
  )
}

/* ─────────────────────────  07 · Switch  ──────────────────────────── */

function SwitchVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Default" note="Switch inside FieldLabel">
        <Field>
          <FieldLabel htmlFor="sw-mfa">
            <Switch id="sw-mfa" defaultChecked />
            Multi-factor authentication
          </FieldLabel>
        </Field>
      </Row>
      <Row label="With description" note="Horizontal — control left, content right">
        <Field orientation="horizontal">
          <Switch id="sw-digest" defaultChecked />
          <FieldContent>
            <FieldLabel htmlFor="sw-digest">Weekly digest</FieldLabel>
            <FieldDescription>
              A Monday summary of pending cycles and failed payouts.
            </FieldDescription>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Disabled" note="Enforced by policy">
        <div data-disabled="true">
          <Field orientation="horizontal">
            <Switch id="sw-locked" defaultChecked disabled />
            <FieldContent>
              <FieldLabel htmlFor="sw-locked">MFA enforced by policy</FieldLabel>
              <FieldDescription>Only a superadmin can relax this rule.</FieldDescription>
            </FieldContent>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ────────────────────────  08 · Choice card  ──────────────────────── */

function ChoiceCardVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Radio cards" note="FieldLabel wraps Field — the whole card selects">
        <FieldSet className="w-full">
          <FieldLegend variant="label">Compute environment</FieldLegend>
          <FieldDescription>Select the compute environment for this cluster.</FieldDescription>
          <RadioGroup defaultValue="k8s" className="grid gap-3 sm:grid-cols-2">
            <FieldLabel htmlFor="cc-k8s">
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Kubernetes</FieldTitle>
                  <FieldDescription>Run GPU workloads on a K8s cluster.</FieldDescription>
                </FieldContent>
                <RadioGroupItem value="k8s" id="cc-k8s" className="sr-only" />
              </Field>
            </FieldLabel>
            <FieldLabel htmlFor="cc-vm">
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Virtual machine</FieldTitle>
                  <FieldDescription>Access a cluster to run GPU workloads.</FieldDescription>
                </FieldContent>
                <RadioGroupItem value="vm" id="cc-vm" className="sr-only" />
              </Field>
            </FieldLabel>
          </RadioGroup>
        </FieldSet>
      </Row>
      <Row label="Checkbox cards" note="Multiple selection — checked cards fill accent-soft">
        <FieldSet className="w-full">
          <FieldLegend variant="label">Permissions</FieldLegend>
          <FieldDescription>Choose what this role can access.</FieldDescription>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["archive", "Archive employee", "Move records out of the active roster."],
              ["create", "Create employee", "Add a new record to the organization."],
              ["delete", "Delete employee", "Permanently remove a record."],
              ["list", "List employees", "Browse every employee in the org."],
              ["view", "View employee", "Open a full employee profile."],
              ["update", "Update employee", "Edit salary, bank and statutory data."],
            ].map(([value, title, description]) => (
              <FieldLabel key={value} htmlFor={`cc-${value}`}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{title}</FieldTitle>
                    <FieldDescription>{description}</FieldDescription>
                  </FieldContent>
                  <Checkbox id={`cc-${value}`} className="sr-only" />
                </Field>
              </FieldLabel>
            ))}
          </div>
        </FieldSet>
      </Row>
    </div>
  )
}

/* ────────────────────────  09 · Field group  ──────────────────────── */

function FieldGroupVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Vertical stack" note="FieldGroup gap-5 — one rhythm between fields">
        <FieldGroup className="w-full">
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="fg-first" required>
                First name
              </FieldLabel>
              <Input id="fg-first" placeholder="e.g. Aarav" />
            </FieldContent>
          </Field>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="fg-last" required>
                Last name
              </FieldLabel>
              <Input id="fg-last" placeholder="e.g. Sharma" />
            </FieldContent>
          </Field>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="fg-email" required>
                Email
              </FieldLabel>
              <Input id="fg-email" type="email" placeholder="aarav@company.com" />
              <FieldDescription>Work email for payroll notifications.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </Row>
    </div>
  )
}

/* ─────────────────────────  10 · Fieldsets  ───────────────────────── */

function FieldsetVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Legend" note="FieldSet + FieldLegend (legend) — text-base">
        <FieldSet className="w-full">
          <FieldLegend>Address information</FieldLegend>
          <FieldDescription>
            We need your address to deliver payroll documents.
          </FieldDescription>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-street" required>
                  Street address
                </FieldLabel>
                <Input id="fs-street" placeholder="e.g. 123 MG Road" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-city" required>
                  City
                </FieldLabel>
                <Input id="fs-city" placeholder="e.g. Bengaluru" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-postal" required>
                  Postal code
                </FieldLabel>
                <Input id="fs-postal" placeholder="e.g. 560001" />
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Row>
      <Row label="Label variant" note="FieldLegend (label) — matches FieldLabel sizing">
        <FieldSet className="w-full">
          <FieldLegend variant="label">Payment method</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-card-name" required>
                  Name on card
                </FieldLabel>
                <Input id="fs-card-name" placeholder="e.g. AARAV SHARMA" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-card-number" required>
                  Card number
                </FieldLabel>
                <Input id="fs-card-number" placeholder="Enter your 16-digit card number" />
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Row>
      <Row label="Nested sets" note="Two FieldSets divided by a FieldSeparator">
        <FieldSet className="w-full">
          <FieldLegend>Employment</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-dept" required>
                  Department
                </FieldLabel>
                <Input id="fs-dept" placeholder="e.g. Finance" />
              </FieldContent>
            </Field>
          </FieldGroup>
          <FieldSeparator>Statutory</FieldSeparator>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="fs-pf" required>
                  PF number
                </FieldLabel>
                <Input id="fs-pf" placeholder="e.g. KRBNG/12345/678" />
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Row>
    </div>
  )
}

/* ─────────────────────────  11 · Separator  ───────────────────────── */

function SeparatorVariant() {
  return (
    <div className="flex flex-col">
      <Row label="With label" note="Rails flank the section label — no fill patch">
        <FieldGroup className="w-full">
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="sp-email" required>
                Email
              </FieldLabel>
              <Input id="sp-email" type="email" placeholder="aarav@company.com" />
            </FieldContent>
          </Field>
          <FieldSeparator>Contact details</FieldSeparator>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="sp-phone" required>
                Phone
              </FieldLabel>
              <Input id="sp-phone" type="tel" placeholder="+91 98765 43210" />
            </FieldContent>
          </Field>
        </FieldGroup>
      </Row>
      <Row label="Bare" note="A plain rule between blocks">
        <FieldGroup className="w-full">
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="sp-first">First name</FieldLabel>
              <Input id="sp-first" placeholder="e.g. Aarav" />
            </FieldContent>
          </Field>
          <FieldSeparator />
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="sp-last">Last name</FieldLabel>
              <Input id="sp-last" placeholder="e.g. Sharma" />
            </FieldContent>
          </Field>
        </FieldGroup>
      </Row>
    </div>
  )
}

/* ───────────────────────────  12 · Error  ─────────────────────────── */

function ErrorVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Input" note="data-invalid on Field · aria-invalid on control">
        <Field data-invalid>
          <FieldContent>
            <FieldLabel htmlFor="er-pf" required>
              PF number
            </FieldLabel>
            <Input
              id="er-pf"
              defaultValue="KRBNG/452"
              aria-invalid="true"
              aria-describedby="er-pf-message"
            />
            <FieldError id="er-pf-message">
              Establishment ID looks invalid — check the regional format.
            </FieldError>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Textarea" note="Copper-red border plus the message">
        <Field data-invalid>
          <FieldContent>
            <FieldLabel htmlFor="er-notes" required>
              Onboarding notes
            </FieldLabel>
            <Textarea
              id="er-notes"
              defaultValue="Incomplete data"
              aria-invalid="true"
              aria-describedby="er-notes-message"
              rows={3}
            />
            <FieldError id="er-notes-message">
              Notes must be at least 20 characters for compliance.
            </FieldError>
          </FieldContent>
        </Field>
      </Row>
      <Row label="Multiple messages" note="FieldError renders a disc list from an issue array">
        <Field data-invalid>
          <FieldContent>
            <FieldLabel htmlFor="er-pan" required>
              PAN
            </FieldLabel>
            <Input id="er-pan" defaultValue="ABCD" aria-invalid="true" />
            <FieldError
              errors={[
                { message: "PAN must be 10 characters." },
                { message: "PAN must follow ABCDE1234F." },
              ]}
            />
          </FieldContent>
        </Field>
      </Row>
      <Row label="Checkbox" note="Checked state resets when the error clears">
        <Field data-invalid>
          <FieldLabel htmlFor="er-terms">
            <Checkbox id="er-terms" aria-invalid="true" className="border-destructive" />I agree to
            the terms
          </FieldLabel>
          <FieldError>You must accept the terms to continue.</FieldError>
        </Field>
      </Row>
    </div>
  )
}

/* ───────────────────────  13 · Responsive  ────────────────────────── */

function ResponsiveVariant() {
  return (
    <div className="flex flex-col">
      <Row
        label="Responsive"
        note="Vertical on narrow containers, horizontal at @md — FieldGroup is the container"
      >
        <FieldGroup className="w-full">
          <Field orientation="responsive">
            <FieldContent>
              <FieldLabel htmlFor="rs-first" required>
                First name
              </FieldLabel>
              <Input id="rs-first" placeholder="e.g. Aarav" />
            </FieldContent>
          </Field>
          <Field orientation="responsive">
            <FieldContent>
              <FieldLabel htmlFor="rs-last" required>
                Last name
              </FieldLabel>
              <Input id="rs-last" placeholder="e.g. Sharma" />
            </FieldContent>
          </Field>
          <Field orientation="responsive">
            <FieldContent>
              <FieldLabel htmlFor="rs-email" required>
                Email
              </FieldLabel>
              <Input id="rs-email" type="email" placeholder="aarav@company.com" />
              <FieldDescription>Work email for notifications.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </Row>
      <Row label="Responsive toggle" note="Switch snaps to the right edge at @md">
        <FieldGroup className="w-full">
          <Field orientation="responsive">
            <FieldContent>
              <FieldTitle>Run payroll automatically</FieldTitle>
              <FieldDescription>
                Starts the cycle on the 1st of every month without asking.
              </FieldDescription>
            </FieldContent>
            <Switch id="rs-auto" aria-label="Run payroll automatically" />
          </Field>
        </FieldGroup>
      </Row>
    </div>
  )
}

/* ───────────────────────  14 · Horizontal  ────────────────────────── */

function HorizontalVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Field content" note="Label left, control right">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="hz-email" required>
              Email
            </FieldLabel>
            <FieldDescription>Work email for notifications.</FieldDescription>
          </FieldContent>
          <Input id="hz-email" type="email" placeholder="aarav@company.com" />
        </Field>
      </Row>
      <Row label="Inline toggle" note="Title and helper left, switch right">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Auto-lock</FieldTitle>
            <FieldDescription>Freezes edits once the cycle is approved.</FieldDescription>
          </FieldContent>
          <Switch id="hz-lock" defaultChecked aria-label="Auto-lock" />
        </Field>
      </Row>
    </div>
  )
}

/* ────────────────────────────  15 · RTL  ──────────────────────────── */

function RtlVariant() {
  return (
    <div className="flex flex-col">
      <Row label="Right to left" note="dir=rtl flips label and control alignment">
        <div dir="rtl" className="w-full">
          <Field orientation="horizontal">
            <Checkbox id="rtl-mail" defaultChecked />
            <FieldContent>
              <FieldLabel htmlFor="rtl-mail">إشعارات البريد الإلكتروني</FieldLabel>
              <FieldDescription>
                تلقي ملخصات كشوف الرواتب وتنبيهات الفشل عبر البريد الإلكتروني.
              </FieldDescription>
            </FieldContent>
          </Field>
        </div>
      </Row>
    </div>
  )
}

/* ─────────────────────────  16 · Full form  ───────────────────────── */

function CompleteForm() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Employee onboarding</CardTitle>
        <CardDescription>Add a new employee to the payroll system.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldSet>
          <FieldLegend>Personal information</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="cf-first" required>
                  First name
                </FieldLabel>
                <Input id="cf-first" placeholder="e.g. Aarav" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="cf-last" required>
                  Last name
                </FieldLabel>
                <Input id="cf-last" placeholder="e.g. Sharma" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="cf-email" required>
                  Email
                </FieldLabel>
                <Input id="cf-email" type="email" placeholder="aarav@company.com" />
                <FieldDescription>Work email for payroll notifications.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator>Employment details</FieldSeparator>

        <FieldGroup>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="cf-dept" required>
                Department
              </FieldLabel>
              <Select defaultValue="engineering">
                <SelectTrigger id="cf-dept">
                  <SelectValue placeholder="Choose department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="hr">Human Resources</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="cf-doj" required>
                Date of joining
              </FieldLabel>
              <Input id="cf-doj" type="date" />
            </FieldContent>
          </Field>
          <Field>
            <FieldContent>
              <FieldLabel htmlFor="cf-pan" required>
                PAN
              </FieldLabel>
              <Input id="cf-pan" placeholder="e.g. ABCDE1234F" maxLength={10} />
              <FieldDescription>Permanent Account Number for tax purposes.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>

        <FieldSet>
          <FieldLegend variant="label">Statutory details</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="cf-pf" required>
                  PF number
                </FieldLabel>
                <Input id="cf-pf" placeholder="e.g. KRBNG/12345/678" />
              </FieldContent>
            </Field>
            <Field>
              <FieldContent>
                <FieldLabel htmlFor="cf-esi" required>
                  ESI number
                </FieldLabel>
                <Input id="cf-esi" placeholder="e.g. 1234567890" />
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>

        <Field>
          <FieldContent>
            <FieldLabel htmlFor="cf-notes">Onboarding notes</FieldLabel>
            <Textarea id="cf-notes" placeholder="Anything the payroll team should know…" rows={3} />
            <FieldDescription>
              Internal notes visible to consultants and superadmins only.
            </FieldDescription>
          </FieldContent>
        </Field>

        <Field orientation="horizontal">
          <Checkbox id="cf-terms" />
          <FieldContent>
            <FieldLabel htmlFor="cf-terms">
              I confirm all details are accurate and authorize payroll processing.
            </FieldLabel>
          </FieldContent>
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline">Cancel</Button>
          <Button>Create employee</Button>
        </div>
      </CardContent>
    </Card>
  )
}

/* ────────────────────────────  Board  ─────────────────────────────── */

function Board() {
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Caption>Component library — 04/05/06</Caption>
        <span className="font-body text-[10px] text-muted-foreground">·</span>
        <Caption>DC design system · V1.0</Caption>
      </div>
      <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
        Field
      </h2>
      <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted-foreground">
        Composable field primitives for accessible forms. Vertical (mobile-first), horizontal, and
        responsive orientations. Covers the shadcn variants: input, textarea, select, slider,
        checkbox, radio, switch, choice cards, field group, fieldsets, separator, error, and RTL.
      </p>
      <Block title="01 · Input">
        <InputVariant />
      </Block>
      <Block title="02 · Textarea">
        <TextareaVariant />
      </Block>
      <Block title="03 · Select">
        <SelectVariant />
      </Block>
      <Block title="04 · Slider">
        <SliderVariant />
      </Block>
      <Block title="05 · Checkbox">
        <CheckboxVariant />
      </Block>
      <Block title="06 · Radio">
        <RadioVariant />
      </Block>
      <Block title="07 · Switch">
        <SwitchVariant />
      </Block>
      <Block title="08 · Choice card">
        <ChoiceCardVariant />
      </Block>
      <Block title="09 · Field group">
        <FieldGroupVariant />
      </Block>
      <Block title="10 · Fieldsets">
        <FieldsetVariant />
      </Block>
      <Block title="11 · Separator">
        <SeparatorVariant />
      </Block>
      <Block title="12 · Error">
        <ErrorVariant />
      </Block>
      <Block title="13 · Responsive">
        <ResponsiveVariant />
      </Block>
      <Block title="14 · Horizontal">
        <HorizontalVariant />
      </Block>
      <Block title="15 · RTL">
        <RtlVariant />
      </Block>
      <Block title="16 · Full form">
        <CompleteForm />
      </Block>
      <p className="mt-12 border-t border-line pt-6 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        FIELD · CONTENT · LABEL · TITLE · DESCRIPTION · ERROR · GROUP · SET · LEGEND · SEPARATOR ·
        VERTICAL · HORIZONTAL · RESPONSIVE · INPUT · TEXTAREA · SELECT · SLIDER · CHECKBOX · RADIO ·
        SWITCH · CHOICE CARD
      </p>
    </Screen>
  )
}

/** Every variant on the light Paper board. */
export const Light: Story = {
  render: () => <Board />,
}

/** Every variant on the dark Paper board. */
export const Dark: Story = {
  render: () => (
    <div className="dark">
      <Board />
    </div>
  ),
}

/** Single field driven by the controls panel. */
export const Playground: Story = {
  render: (args) => (
    <div className="flex min-h-52 items-center justify-center bg-background p-10">
      <div className="w-80">
        <Field {...args}>
          <FieldContent>
            <FieldLabel htmlFor="pg-input" required>
              Company name
            </FieldLabel>
            <Input id="pg-input" placeholder="e.g. Sri Venkateswara Textiles" />
            <FieldDescription>
              The registered legal name — shown across payroll documents.
            </FieldDescription>
          </FieldContent>
        </Field>
      </div>
    </div>
  ),
  args: {
    orientation: "vertical",
  },
}

const Only = (title: string, node: ReactNode): Story => ({
  render: () => (
    <Screen>
      <Block title={title}>{node}</Block>
    </Screen>
  ),
})

export const OnlyInput = Only("01 · Input", <InputVariant />)
export const OnlyTextarea = Only("02 · Textarea", <TextareaVariant />)
export const OnlySelect = Only("03 · Select", <SelectVariant />)
export const OnlySlider = Only("04 · Slider", <SliderVariant />)
export const OnlyCheckbox = Only("05 · Checkbox", <CheckboxVariant />)
export const OnlyRadio = Only("06 · Radio", <RadioVariant />)
export const OnlySwitch = Only("07 · Switch", <SwitchVariant />)
export const OnlyChoiceCard = Only("08 · Choice card", <ChoiceCardVariant />)
export const OnlyFieldGroup = Only("09 · Field group", <FieldGroupVariant />)
export const OnlyFieldset = Only("10 · Fieldsets", <FieldsetVariant />)
export const OnlySeparator = Only("11 · Separator", <SeparatorVariant />)
export const OnlyError = Only("12 · Error", <ErrorVariant />)
export const OnlyResponsive = Only("13 · Responsive", <ResponsiveVariant />)
export const OnlyHorizontal = Only("14 · Horizontal", <HorizontalVariant />)
export const OnlyRtl = Only("15 · RTL", <RtlVariant />)
export const OnlyCompleteForm = Only("16 · Full form", <CompleteForm />)
