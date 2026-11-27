/// <reference types="@testing-library/jest-dom" />
import { act, render, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { alertsReducer, AlertProvider, useAlertContext } from "./alert-store";
import { useAlert, type AlertApi } from "./use-alert";
import type { AlertItem, AlertPosition } from "./alert-types";

const item = (id: string, position: AlertPosition): AlertItem => ({
  id, variant: "info", title: `t-${id}`, position, dismissible: true,
});

describe("alertsReducer", () => {
  it("appends full-width alerts chronologically with no cap", () => {
    let state = alertsReducer([], { type: "show", item: item("a", "below-header") });
    state = alertsReducer(state, { type: "show", item: item("b", "below-header") });
    expect(state.map((a) => a.id)).toEqual(["a", "b"]);
  });

  it("keeps corner insertion chronological and evicts the oldest beyond five", () => {
    let state: AlertItem[] = [];
    for (let i = 1; i <= 6; i++) state = alertsReducer(state, { type: "show", item: item(String(i), "top-right") });
    const corner = state.filter((a) => a.position === "top-right");
    expect(corner.map((a) => a.id)).toEqual(["2", "3", "4", "5", "6"]);
  });

  it("caps per corner position, not globally", () => {
    let state: AlertItem[] = [];
    for (let i = 1; i <= 6; i++) state = alertsReducer(state, { type: "show", item: item(`r${i}`, "top-right") });
    state = alertsReducer(state, { type: "show", item: item("l1", "top-left") });
    expect(state.filter((a) => a.position === "top-right")).toHaveLength(5);
    expect(state.filter((a) => a.position === "top-left")).toHaveLength(1);
  });

  it("dismiss removes the matching id only", () => {
    let state = alertsReducer([], { type: "show", item: item("a", "top-right") });
    state = alertsReducer(state, { type: "show", item: item("b", "top-right") });
    state = alertsReducer(state, { type: "dismiss", id: "a" });
    expect(state.map((a) => a.id)).toEqual(["b"]);
  });
});

describe("useAlert", () => {
  it("throws outside a provider", () => {
    expect(() => renderHook(() => useAlert())).toThrow(/AlertProvider/);
  });

  function Probe({ onReady }: { onReady: (ctx: { alerts: AlertItem[]; api: AlertApi }) => void }) {
    const ctx = useAlertContext();
    onReady({ alerts: ctx.alerts, api: useAlert() });
    return null;
  }

  function harness() {
    let ctx!: { alerts: AlertItem[]; api: AlertApi };
    render(
      <AlertProvider>
        <Probe onReady={(c) => { ctx = c; }} />
      </AlertProvider>,
    );
    return () => ctx;
  }

  it("show stores the item with resolved defaults and returns its id", () => {
    const read = harness();
    let id = "";
    act(() => { id = read().api.show({ title: "Heads up" }); });
    expect(read().alerts).toHaveLength(1);
    expect(read().alerts[0]).toMatchObject({
      id, title: "Heads up", variant: "info", position: "top-right", dismissible: true,
    });
  });

  it("shortcuts map to the right variants", () => {
    const read = harness();
    act(() => { read().api.success("Saved"); read().api.error("Failed"); read().api.warn("Near limit"); read().api.info("FYI"); });
    expect(read().alerts.map((a) => a.variant)).toEqual(["success", "destructive", "caution", "info"]);
  });

  it("dismiss removes the item the hook created", () => {
    const read = harness();
    let id = "";
    act(() => { id = read().api.show({ title: "Bye" }); });
    act(() => { read().api.dismiss(id); });
    expect(read().alerts).toHaveLength(0);
  });
});
