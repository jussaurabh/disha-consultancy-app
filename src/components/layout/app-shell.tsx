import { Outlet } from "react-router-dom";
import { AlertViewport } from "@/components/ui/alert";
import { SiteHeader } from "./site-header";

export function AppShell() {
  return (
    <div data-testid="app-shell">
      <SiteHeader />
      <AlertViewport />
      <main className="flex-1 overflow-auto bg-ground">
        <Outlet />
      </main>
    </div>
  );
}
