import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertVariant } from "./alert-types";

/**
 * DC design system — "13 / Alerts" board (DC DESIGN SYSTEM · V1.0).
 *
 * Spec: shell flex row · gap 10 · pad 12/14 · r 10 · icon 16×16 stroke
 * · title 13/600 · desc 12/150% · close 24×24 ghost · action h 36
 * · one corner slot — close or action, never both.
 *
 * Variants: info · success · destructive · caution · width: full · inline
 *
 * Pure visual primitive — no state, never imports the store.
 */
const iconMap: Record<AlertVariant, React.ElementType> = {
  info: InfoIcon,
  success: CircleCheckIcon,
  destructive: CircleAlertIcon,
  caution: TriangleAlertIcon,
};

const iconTone: Record<AlertVariant, string> = {
  info: "text-muted",
  success: "text-accent",
  destructive: "text-danger",
  caution: "text-copper",
};

const titleTone: Record<AlertVariant, string> = {
  info: "text-ink",
  success: "text-accent",
  destructive: "text-danger",
  caution: "text-copper",
};

export const alertVariants = cva(
  "relative flex items-center gap-2.5 rounded-lg border py-3 pr-3 pl-3.5 font-body",
  {
    variants: {
      variant: {
        info: "border-line bg-surface",
        success: "border-accent/35 bg-accent-soft",
        destructive: "border-danger/35 bg-danger-soft",
        caution: "border-copper/35 bg-copper-soft",
      },
      width: {
        full: "w-full",
        inline: "w-fit max-w-[520px]",
      },
    },
    defaultVariants: {
      variant: "info",
      width: "full",
    },
  },
);

interface AlertProps
  extends React.ComponentProps<"div">, VariantProps<typeof alertVariants> {
  title?: string;
  icon?: boolean;
  onClose?: () => void;
  action?: React.ReactNode;
}

function Alert({
  className,
  variant = "info",
  width = "full",
  icon = true,
  title,
  children,
  onClose,
  action,
  ...props
}: AlertProps) {
  const Icon = iconMap[variant ?? "info"];
  const resolvedVariant = variant ?? "info";
  const corner = action ? (
    <div data-slot="alert-action" className="flex shrink-0 items-center">
      {action}
    </div>
  ) : onClose ? (
    <button
      type="button"
      data-slot="alert-close"
      aria-label="Dismiss alert"
      onClick={onClose}
      className="flex size-6 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-pressed"
    >
      <XIcon className="size-3" aria-hidden />
    </button>
  ) : null;

  return (
    <div
      data-slot="alert"
      data-variant={resolvedVariant}
      role={resolvedVariant === "destructive" ? "alert" : "status"}
      className={cn(
        alertVariants({ variant: resolvedVariant, width, className }),
      )}
      {...props}
    >
      {icon ? (
        <Icon
          aria-hidden
          data-slot="alert-icon"
          className={cn("size-4 shrink-0", iconTone[resolvedVariant])}
        />
      ) : null}
      <div className="min-w-0 flex-1">
        {title ? (
          <div
            data-slot="alert-title"
            className={cn(
              "font-body text-[13px] font-semibold leading-[18px]",
              titleTone[resolvedVariant],
            )}
          >
            {title}
          </div>
        ) : null}
        {children ? (
          <div
            data-slot="alert-description"
            className="font-body text-xs leading-normal text-muted"
          >
            {children}
          </div>
        ) : null}
      </div>
      {corner}
    </div>
  );
}

export { Alert, type AlertProps };
