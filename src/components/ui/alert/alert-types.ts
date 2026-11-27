import type { ReactNode } from "react"

export type AlertVariant = "info" | "success" | "destructive" | "caution"

export type AlertPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "below-header"
  | "below-secondary-header"

export interface AlertShowOptions {
  title: string
  variant?: AlertVariant
  description?: ReactNode
  action?: ReactNode
  position?: AlertPosition
  duration?: number
  dismissible?: boolean
}

export interface AlertItem {
  id: string
  variant: AlertVariant
  title: string
  description?: ReactNode
  action?: ReactNode
  position: AlertPosition
  duration?: number
  dismissible: boolean
}

export const CORNER_POSITIONS = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const satisfies readonly AlertPosition[]

export const MAX_CORNER_ALERTS = 5
