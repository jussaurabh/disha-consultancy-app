"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { orgsApi } from "@/api/orgs";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/providers/use-auth";
import {
  Plus,
  Download,
  Upload,
  Ellipsis,
} from "lucide-react";
import { OrganizationsList } from "./tabs/OrganizationsList";

export default function OrganizationsPage() {
  const { user, hasPermission } = useAuth();

  const consultancyId = user?.scope_id ?? "";
  const canArchive = hasPermission("org:archive");

  const { data: response, isLoading } = useQuery({
    queryKey: ["orgs", consultancyId, false],
    queryFn: () =>
      orgsApi
        .listOrgs(consultancyId, { include_archived: false })
        .then((r) => r.data),
    enabled: !!consultancyId,
  });

  const total = response?.total;
  const showCounts = !isLoading && total !== undefined;

  return (
    <div className="pb-4 md:pb-6">
      <PageHeader
        variant="index"
        eyebrow={showCounts ? `Client companies · ${total} total` : undefined}
        title="Organizations"
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 rounded-md px-4 font-body text-[13px] font-semibold"
                >
                  <Ellipsis className="size-3.75 text-muted" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Organizations
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/organizations/new">
              <Button className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90">
                <Plus className="size-[13px]" />
                Create organization
              </Button>
            </Link>
          </>
        }
      />

      <OrganizationsList consultancyId={consultancyId} canArchive={canArchive} />
    </div>
  );
}