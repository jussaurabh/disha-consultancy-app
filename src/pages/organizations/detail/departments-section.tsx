import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import { departmentsApi, type Department, type ListDepartmentsResponse } from "@/api/departments";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Alert } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

type ApiError = { response?: { data?: { message?: string } } };

export default function OrgDepartmentsSection({ orgId }: { orgId: string }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [listError, setListError] = useState<string | null>(null);

  const { data: response, isLoading, error, refetch } = useQuery({
    queryKey: ["departments", orgId, page],
    queryFn: () =>
      departmentsApi.list({ org_id: orgId, page, limit: 20 }).then((r) => r.data),
    onError: (err) => {
      setListError((err as ApiError)?.response?.data?.message ?? "Failed to load departments");
    },
    onSuccess: () => {
      setListError(null);
    },
  });

  const departments = response?.data ?? [];
  const totalPages = response?.totalPages ?? 1;
  const total = response?.total ?? 0;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Departments</h2>
        <p className="text-sm text-muted-foreground">
          Teams and cost centres for this organization.
        </p>
      </div>

      {listError && (
        <Alert variant="destructive" title="List failed" onClose={() => setListError(null)}>
          {listError}
        </Alert>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && departments.length === 0 && (
        <EmptyState
          variant="no-data"
          title="No departments yet"
          subTitle="Create the first department to get started."
        />
      )}

      {!isLoading && departments.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Employees</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created at</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((row) => (
                <TableRow
                  key={row._id}
                  className={`hover:bg-muted/30 ${row.is_archived ? "opacity-50" : ""}`}
                >
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.employee_count ?? "—"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.is_archived
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          row.is_archived ? "bg-muted-foreground" : "bg-primary"
                        }`}
                      />
                      {row.is_archived ? "Archived" : "Active"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.created_at
                      ? format(new Date(row.created_at), "MMM yyyy")
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" aria-label="Open actions">
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) setPage(page - 1);
                }}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                aria-current="page"
                className="text-sm text-muted-foreground"
                onClick={(e) => e.preventDefault()}
              >
                Page {page} of {totalPages}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < totalPages) setPage(page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}