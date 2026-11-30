import { createPortal } from "react-dom"
import { useEffect, useMemo, useRef } from "react"
import type { ReactNode } from "react"
import { Alert } from "./alert"
import { cn } from "@/lib/utils"
import { useAlertContext } from "./alert-store"
import type { AlertItem, AlertPosition } from "./alert-types"
import { CORNER_POSITIONS } from "./alert-types"

const cornerRegionClasses: Record<(typeof CORNER_POSITIONS)[number], string> = {
  "top-left": "left-4 top-4 items-start",
  "top-right": "right-4 top-4 items-end",
  "bottom-left": "left-4 bottom-4 items-start",
  "bottom-right": "right-4 bottom-4 items-end",
}

const DOCKED_GUTTER = "px-4 pt-4 md:px-6"

const enterAnim: Record<AlertPosition, string> = {
  "top-left": "animate-in fade-in slide-in-from-left-2 duration-200",
  "top-right": "animate-in fade-in slide-in-from-right-2 duration-200",
  "bottom-left": "animate-in fade-in slide-in-from-left-2 duration-200",
  "bottom-right": "animate-in fade-in slide-in-from-right-2 duration-200",
  "below-header": "animate-in fade-in slide-in-from-top-1 duration-200",
  "below-secondary-header": "animate-in fade-in duration-200",
}

type AlertEntryProps = {
  item: AlertItem
  onDismiss: (id: string) => void
  isCorner?: boolean
}

function AlertEntry({ item, onDismiss, isCorner }: AlertEntryProps) {
  useEffect(() => {
    if (!item.duration || item.duration <= 0) return
    const timer = setTimeout(() => onDismiss(item.id), item.duration)
    return () => clearTimeout(timer)
  }, [item, onDismiss])

  return (
    <Alert
      variant={item.variant}
      title={item.title}
      action={item.action}
      onClose={item.dismissible ? () => onDismiss(item.id) : undefined}
      width={isCorner ? "inline" : "full"}
      className={cn(enterAnim[item.position], isCorner && "pointer-events-auto")}
    >
      {item.description}
    </Alert>
  )
}

function dockedRegion(children: ReactNode, position: AlertPosition) {
  return (
    <div
      data-slot="alert-region"
      data-position={position}
      aria-live="polite"
      className={`w-full ${DOCKED_GUTTER}`}
    >
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}

export function AlertViewport() {
  const { alerts, slots, dismiss } = useAlertContext()

  const grouped = useMemo(
    () =>
      alerts.reduce<Partial<Record<AlertPosition, AlertItem[]>>>((acc, item) => {
        ;(acc[item.position] ??= []).push(item)
        return acc
      }, {}),
    [alerts],
  )

  if (alerts.length === 0) return null

  return (
    <div data-testid="alert-viewport">
      {CORNER_POSITIONS.map((position) => {
        const group = grouped[position] ?? []
        if (group.length === 0) return null
        return createPortal(
          <div
            data-slot="alert-region"
            data-position={position}
            aria-live="polite"
            className={
              "pointer-events-none fixed z-50 flex flex-col gap-2 " + cornerRegionClasses[position]
            }
          >
            {[...group]
              .reverse()
              .map((item) => (
                <AlertEntry key={item.id} item={item} onDismiss={dismiss} isCorner />
              ))}
          </div>,
          document.body,
        )
      })}

      {grouped["below-header"]?.length ? (
        <div
          data-slot="alert-region"
          data-position="below-header"
          aria-live="polite"
          className={`w-full ${DOCKED_GUTTER}`}
        >
          <div className="flex flex-col gap-2">
            {grouped["below-header"].map((item) => (
              <AlertEntry key={item.id} item={item} onDismiss={dismiss} />
            ))}
          </div>
        </div>
      ) : null}

      {grouped["below-secondary-header"]?.length ? (
        slots["below-secondary-header"] ? (
          createPortal(
            dockedRegion(
              grouped["below-secondary-header"]!.map((item) => (
                <AlertEntry key={item.id} item={item} onDismiss={dismiss} />
              )),
              "below-secondary-header",
            ),
            slots["below-secondary-header"]!,
          )
        ) : (
          // Fallback: no slot registered — render into the below-header region.
          <div
            data-slot="alert-region"
            data-position="below-header"
            aria-live="polite"
            className={`w-full ${DOCKED_GUTTER}`}
          >
            <div className="flex flex-col gap-2">
              {grouped["below-secondary-header"].map((item) => (
                <AlertEntry key={item.id} item={item} onDismiss={dismiss} />
              ))}
            </div>
          </div>
        )
      ) : null}
    </div>
  )
}

export function AlertSlot({
  position = "below-secondary-header",
  className,
}: { position?: "below-secondary-header"; className?: string }) {
  const { registerSlot } = useAlertContext()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const unregister = registerSlot(position, ref.current as HTMLElement)
    return unregister
  }, [registerSlot, position])

  return (
    <div ref={ref} data-slot="alert-slot" data-position={position} className={className} />
  )
}
