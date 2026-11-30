import * as React from "react";
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch";

import { cn } from "@/lib/utils";

const switchSizes = {
  default: { root: "h-[1.15rem] w-8", thumb: "size-4" },
  sm: { root: "h-3.5 w-6", thumb: "size-3" },
} as const;

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive> & {
  size?: "sm" | "default";
}) {
  const sizes = switchSizes[size];

  return (
    <SwitchPrimitive
      data-size={size}
      className={cn(
        "peer inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-checked:bg-primary cursor-pointer",
        sizes.root,
        className,
      )}
      {...props}
    >
      <SwitchThumb
        className={cn(
          "pointer-events-none block rounded-full bg-background ring-0 transition-transform data-unchecked:translate-x-0 data-checked:translate-x-[calc(100%-2px)] dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground cursor-pointer",
          sizes.thumb,
        )}
      />
    </SwitchPrimitive>
  );
}

function SwitchChoiceCard({
  label,
  description,
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive> & {
  label: string;
  description?: string;
  size?: "sm" | "default";
}) {
  return (
    <Field
      data-variant="card"
      className={cn(
        "relative flex cursor-pointer items-center justify-between gap-8 rounded-xl border border-border bg-card px-5 py-4 transition-colors not-has-[[data-checked]]:hover:bg-surface-pressed has-data-[checked]:border-primary/40 has-data-[checked]:bg-accent-soft has-data-disabled:cursor-not-allowed",
        className,
      )}
    >
      <div data-slot="stack" className="flex flex-col gap-0.5 cursor-pointer">
        <FieldLabel className="font-body text-sm font-medium leading-snug text-foreground after:absolute after:inset-0 after:content-['']">
          {label}
        </FieldLabel>
        {description ? (
          <FieldDescription className="font-body text-xs text-muted-foreground">
            {description}
          </FieldDescription>
        ) : null}
      </div>
      <Switch size={size} {...props} />
    </Field>
  );
}

export { Switch, SwitchChoiceCard };
