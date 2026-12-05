import { useState } from "react";
import { useAuth } from "@/providers/use-auth";
import { SecondaryHeader } from "@/components/ui/secondary-header";
import {
  SettingsRail,
  type SectionId,
  type SettingsRailSection,
} from "./settings-rail";

export const SETTINGS_SECTIONS: SettingsRailSection[] = [
  { id: "profile", label: "Profile", group: "Personal" },
  { id: "password-security", label: "Password & security", group: "Personal" },
  { id: "consultancy-profile", label: "Consultancy profile", group: "Workspace" },
  { id: "team-members", label: "Team members", group: "Workspace" },
  { id: "danger-zone", label: "Danger zone", group: "Workspace" },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState<SectionId>("profile");

  const handleSelect = (id: SectionId) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="flex flex-1 flex-col">
      <SecondaryHeader>
        <SecondaryHeader.Title name="Settings" />
        <SecondaryHeader.Actions>
          <span className="text-[13px] leading-4 text-muted-foreground">
            Signed in as {user?.email}
          </span>
        </SecondaryHeader.Actions>
      </SecondaryHeader>

      <div className="flex items-start gap-6 px-4 py-6 md:px-6">
        <aside className="sticky top-6 w-56 shrink-0">
          <SettingsRail
            sections={SETTINGS_SECTIONS}
            activeId={activeId}
            onSelect={handleSelect}
          />
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          {SETTINGS_SECTIONS.map((section) => (
            <div
              key={section.id}
              id={section.id}
              data-testid={`settings-${section.id}`}
              className="scroll-mt-6"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
