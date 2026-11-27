import * as React from "react"
import { useCallback, useMemo, useReducer, useState } from "react"
import type { ReactNode } from "react"
import type { AlertItem, AlertPosition, AlertShowOptions } from "./alert-types"
import { CORNER_POSITIONS, MAX_CORNER_ALERTS } from "./alert-types"

export type AlertAction =
  | { type: "show"; item: AlertItem }
  | { type: "dismiss"; id: string }

export function alertsReducer(state: AlertItem[], action: AlertAction): AlertItem[] {
  switch (action.type) {
    case "show": {
      const next = [...state, action.item];
      if (!CORNER_POSITIONS.includes(action.item.position as (typeof CORNER_POSITIONS)[number])) return next;
      const samePosition = next.filter((a) => a.position === action.item.position);
      if (samePosition.length <= MAX_CORNER_ALERTS) return next;
      const oldest = samePosition[0]!;
      return next.filter((a) => a.id !== oldest.id);
    }
    case "dismiss":
      return state.filter((a) => a.id !== action.id);
  }
}

export interface AlertContextValue {
  alerts: AlertItem[];
  slots: Partial<Record<AlertPosition, HTMLElement>>;
  show(options: AlertShowOptions): string;
  dismiss(id: string): void;
  registerSlot(position: AlertPosition, node: HTMLElement | null): () => void;
}

const AlertContext = /*@__PURE__*/ React.createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, dispatch] = useReducer(alertsReducer, []);
  const [slots, setSlots] = useState<Partial<Record<AlertPosition, HTMLElement>>>({});

  const show = useCallback(
    (options: AlertShowOptions): string => {
      const item: AlertItem = {
        id: crypto.randomUUID(),
        variant: options.variant ?? "info",
        title: options.title,
        description: options.description,
        action: options.action,
        position: options.position ?? "top-right",
        duration: options.duration,
        dismissible: options.dismissible ?? true,
      };
      dispatch({ type: "show", item });
      return item.id;
    },
    [],
  );

  const dismiss = useCallback((id: string) => {
    dispatch({ type: "dismiss", id });
  }, []);

  const registerSlot = useCallback(
    (position: AlertPosition, node: HTMLElement | null): (() => void) => {
      setSlots((prev) => {
        const next = { ...prev }
        if (node === null) {
          delete next[position]
          return next
        }
        return { ...prev, [position]: node }
      })
      return () => {
        setSlots((prev) => {
          const next = { ...prev }
          delete next[position]
          return next
        })
      };
    },
    [],
  );

  const value = useMemo<AlertContextValue>(
    () => ({ alerts, slots, show, dismiss, registerSlot }),
    [alerts, slots, show, dismiss, registerSlot],
  );

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
}

export function useAlertContext(): AlertContextValue {
  const context = React.useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert must be used within an AlertProvider");
  }
  return context;
}
