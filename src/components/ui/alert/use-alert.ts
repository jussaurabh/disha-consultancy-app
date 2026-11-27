import { useCallback, useMemo } from "react"
import { useAlertContext } from "./alert-store"
import type { AlertShowOptions } from "./alert-types"

export function useAlert(): AlertApi {
  const { alerts, show, dismiss, registerSlot } = useAlertContext();

  const boundShow = useCallback(
    (options: AlertShowOptions): string => show(options),
    [show],
  );

  const boundDismiss = useCallback((id: string) => dismiss(id), [dismiss]);

  const info = useCallback(
    (title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string =>
      boundShow({ title, variant: "info", ...options }),
    [boundShow],
  );

  const success = useCallback(
    (title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string =>
      boundShow({ title, variant: "success", ...options }),
    [boundShow],
  );

  const warn = useCallback(
    (title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string =>
      boundShow({ title, variant: "caution", ...options }),
    [boundShow],
  );

  const error = useCallback(
    (title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string =>
      boundShow({ title, variant: "destructive", ...options }),
    [boundShow],
  );

  return useMemo<AlertApi>(
    () => ({
      show: boundShow,
      dismiss: boundDismiss,
      info,
      success,
      warn,
      error,
    }),
    [boundShow, boundDismiss, info, success, warn, error],
  );
}

export interface AlertApi {
  show(options: AlertShowOptions): string;
  info(title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string;
  success(title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string;
  warn(title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string;
  error(title: string, options?: Partial<Omit<AlertShowOptions, "title" | "variant">>): string;
  dismiss(id: string): void;
}
