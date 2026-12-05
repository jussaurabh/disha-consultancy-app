import { cn } from "@/lib/utils";

export type SectionId =
  | "profile"
  | "password-security"
  | "consultancy-profile"
  | "team-members"
  | "danger-zone";

export interface SettingsRailSection {
  id: SectionId;
  label: string;
  group: "Personal" | "Workspace";
}

function SettingsRailItem({
  section,
  active,
  onSelect,
}: {
  section: SettingsRailSection;
  active: boolean;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <button
      type="button"
      data-active={active ? "true" : "false"}
      aria-current={active ? "true" : undefined}
      onClick={() => onSelect(section.id)}
      className={cn(
        "relative flex w-full items-center rounded-md px-3 py-2 text-left text-[13px] leading-tight transition-colors",
        active
          ? "bg-accent-soft font-medium text-accent"
          : "text-foreground hover:bg-surface-pressed",
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
      )}
      {section.label}
    </button>
  );
}

export function SettingsRail({
  sections,
  activeId,
  onSelect,
}: {
  sections: SettingsRailSection[];
  activeId: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  const groups = [...new Set(sections.map((s) => s.group))];

  return (
    <nav
      aria-label="Settings sections"
      className="rounded-xl border border-line bg-surface p-2"
    >
      {groups.map((group, gi) => (
        <div key={group} className={cn(gi > 0 && "mt-4")}>
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {group.toUpperCase()}
          </p>
          <div className="space-y-0.5">
            {sections
              .filter((s) => s.group === group)
              .map((s) => (
                <SettingsRailItem
                  key={s.id}
                  section={s}
                  active={s.id === activeId}
                  onSelect={onSelect}
                />
              ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
