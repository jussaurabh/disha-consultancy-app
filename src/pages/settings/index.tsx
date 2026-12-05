import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { SecondaryHeader } from "@/components/ui/secondary-header";
import { useAuth } from "@/providers/use-auth";
import {
  ConsultancyProfileCard,
  type ConsultancyData,
} from "./consultancy-profile-card";
import { DangerZoneCard } from "./danger-zone-card";
import { PasswordSecurityCard } from "./password-security-card";
import { ProfileCard, type ProfileData } from "./profile-card";
import {
  SettingsRail,
  type SectionId,
  type SettingsRailSection,
} from "./settings-rail";
import { TeamMembersCard } from "./team-members-card";

export const SETTINGS_SECTIONS: SettingsRailSection[] = [
  { id: "profile", label: "Profile", group: "Personal" },
  { id: "password-security", label: "Password & security", group: "Personal" },
  {
    id: "consultancy-profile",
    label: "Consultancy profile",
    group: "Workspace",
  },
  { id: "team-members", label: "Team members", group: "Workspace" },
  { id: "danger-zone", label: "Danger zone", group: "Workspace" },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState<SectionId>("profile");
  // Cards copy their props into local state on mount, so initialize once here
  // and let only the cards' save handlers mutate it.
  // shortcut: auth state changes are not synced into card state because cards
  // copy props on mount; remount the page (key change) when live sync is needed.
  const [profile, setProfile] = useState<ProfileData>(() => ({
    fullName: "Arjun Kulkarni",
    email: user?.email ?? "",
    phone: "+91 98450 21223",
    role: user?.roles?.[0]?.name ?? "Consultant admin",
  }));
  const [consultancy, setConsultancy] = useState<ConsultancyData>(() => ({
    name: "Disha Consultancy LLP",
    gstin: "29ABCDE1234F1Z5",
    address: "4th Floor, Prestige Towers, MG Road, Bengaluru 560001",
    supportEmail: "support@dishaconsultancy.in",
    website: "dishaconsultancy.in",
  }));

  const handleSelect = (id: SectionId) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleProfileSave = (next: { fullName: string; email: string }) => {
    setProfile((prev) => ({ ...prev, ...next }));
    toast.success("Profile updated");
  };

  const handleConsultancySave = (next: {
    name: string;
    gstin: string;
    address: string;
  }) => {
    setConsultancy((prev) => ({ ...prev, ...next }));
    toast.success("Consultancy profile updated");
  };

  const sectionCards: Record<SectionId, ReactNode> = {
    profile: <ProfileCard profile={profile} onSave={handleProfileSave} />,
    "password-security": <PasswordSecurityCard />,
    "consultancy-profile": (
      <ConsultancyProfileCard
        consultancy={consultancy}
        onSave={handleConsultancySave}
      />
    ),
    "team-members": <TeamMembersCard />,
    "danger-zone": <DangerZoneCard />,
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
            >
              {sectionCards[section.id]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
