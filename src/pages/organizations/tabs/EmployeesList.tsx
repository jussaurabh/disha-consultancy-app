import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgsApi } from "@/api/orgs";
import { employeesApi, type EmployeeListItem } from "@/api/employees";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FilterBar, SearchInput, FilterSelect } from "@/components/ui/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/providers/use-auth";
import { useAlert } from "@/components/ui/alert";
import { Plus, Loader2, Ellipsis, Archive, ArchiveRestore, Trash2 } from "lucide-react";
// import { EmployeeActionConfirmDialog } from "@/components/dialogs/employee-action-confirm-dialog";

const EMPLOYEE_FIELDS = "_id,org_id,employee_code,department,designation,employee_name,join_date,created_at,is_archived";

interface EmployeesListProps {
  consultancyId: string;
}

export function EmployeesList({ consultancyId }: EmployeesListProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const alert = useAlert();
  useAuth();

  // Filter states
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState("");

  // Confirm dialog state
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    action: "archive" | "unarchive" | "delete";
    employee: EmployeeListItem;
  } | null>(null);

  const { data: orgsResponse } = useQuery({
    queryKey: ["orgs", consultancyId, false],
    queryFn: () =>
      orgsApi.listOrgs(consultancyId, { include_archived: false }).then((r) => r.data),
    enabled: !!consultancyId,
  });

  const orgs = orgsResponse?.data ?? [];

  const { data: employeesResponse, isLoading } = useQuery({
    queryKey: ["employees", consultancyId, orgFilter, employeeSearchQuery],
    queryFn: () =>
      employeesApi
        .listEmployees(consultancyId, {
          org_id: orgFilter || undefined,
          search: employeeSearchQuery || undefined,
          fields: EMPLOYEE_FIELDS,
          page: 1,
          limit: 50,
        })
        .then((r) => r.data),
    enabled: !!consultancyId,
  });

  const employees = employeesResponse?.data ?? [];

  const archiveEmployeeMutation = useMutation({
    mutationFn: ({ orgId, employeeId }: { orgId: string; employeeId: string }) =>
      employeesApi.archiveEmployee(orgId, employeeId, consultancyId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      alert.success("Employee archived");
    },
    onError: (error) => {
      alert.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to archive employee",
      );
    },
  });

  const unarchiveEmployeeMutation = useMutation({
    mutationFn: ({ orgId, employeeId }: { orgId: string; employeeId: string }) =>
      employeesApi.unarchiveEmployee(orgId, employeeId, consultancyId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      alert.success("Employee unarchived");
    },
    onError: (error) => {
      alert.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to unarchive employee",
      );
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: ({ orgId, employeeId }: { orgId: string; employeeId: string }) =>
      employeesApi.deleteEmployee(orgId, employeeId, consultancyId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      alert.success("Employee deleted");
    },
    onError: (error) => {
      alert.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to delete employee",
      );
    },
  });

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    try {
      const { action, employee } = confirmAction;
      if (action === "archive") {
        await archiveEmployeeMutation.mutateAsync({ orgId: employee.org_id, employeeId: employee._id });
      } else if (action === "unarchive") {
        await unarchiveEmployeeMutation.mutateAsync({ orgId: employee.org_id, employeeId: employee._id });
      } else if (action === "delete") {
        await deleteEmployeeMutation.mutateAsync({ orgId: employee.org_id, employeeId: employee._id });
      }
      setConfirmDialogOpen(false);
      setConfirmAction(null);
    } catch {
      // Error is handled by mutation onError
    }
  };

  const handleCancelAction = () => {
    setConfirmDialogOpen(false);
    setConfirmAction(null);
  };

  const handleArchiveClick = (employee: EmployeeListItem) => {
    setConfirmAction({ action: "archive", employee });
    setConfirmDialogOpen(true);
  };

  const handleUnarchiveClick = (employee: EmployeeListItem) => {
    setConfirmAction({ action: "unarchive", employee });
    setConfirmDialogOpen(true);
  };

  const handleDeleteClick = (employee: EmployeeListItem) => {
    setConfirmAction({ action: "delete", employee });
    setConfirmDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8" data-testid="loader">
        <Loader2 className="h-8 w-8 animate-spin text-muted" />
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="mx-4 mt-6 md:mx-6">
        <EmptyState
          variant="empty"
          title="No employees yet"
          subTitle="Add employees to start managing payroll."
          actions={
            <Button
              className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90"
              onClick={() => navigate("/organizations/new/employees/new")}
            >
              <Plus className="size-[13px]" />
              Add employee
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-4 mt-6 md:mx-6">
      <FilterBar
        className="mt-6"
        aria-label="Employee filters"
        left={
          <>
            <SearchInput
              placeholder="Search employees…"
              value={employeeSearchQuery}
              onChange={setEmployeeSearchQuery}
              width="w-[280px]"
            />
            <FilterSelect
              options={[
                { value: "", label: "All organizations" },
                ...orgs.map((org) => ({
                  value: org._id,
                  label: org.company_name,
                })),
              ]}
              value={orgFilter}
              onValueChange={setOrgFilter}
              placeholder="All organizations"
              width="w-[250px]"
            />
          </>
        }
      />

      <div className="overflow-x-auto">
        <Table data-testid="employees-table">
          <TableHeader>
            <TableRow>
              <TableHead>Employee Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee) => (
              <TableRow
                key={employee._id}
                className={cn(
                  "cursor-pointer",
                  employee.is_archived && "opacity-50",
                )}
              >
                <TableCell className="font-medium">{employee.employee_code}</TableCell>
                <TableCell>{employee.employee_name}</TableCell>
                <TableCell>{employee.department?.name ?? "—"}</TableCell>
                <TableCell>{employee.designation?.name ?? "—"}</TableCell>
                <TableCell>{format(new Date(employee.join_date), "dd MMM yyyy")}</TableCell>
                <TableCell>{format(new Date(employee.created_at), "dd MMM yyyy")}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8"
                      >
                        <Ellipsis className="size-4" />
                        <span className="sr-only">Open actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {!employee.is_archived && (
                        <DropdownMenuItem onClick={() => handleArchiveClick(employee)}>
                          <Archive className="h-4 w-4" />
                          Archive
                        </DropdownMenuItem>
                      )}
                      {employee.is_archived && (
                        <DropdownMenuItem onClick={() => handleUnarchiveClick(employee)}>
                          <ArchiveRestore className="h-4 w-4" />
                          Unarchive
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleDeleteClick(employee)}>
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {confirmDialogOpen && confirmAction && (
        <div data-testid="employee-action-confirm-dialog">
          <div>
            <h2>
              {confirmAction.action === "archive"
                ? "Archive employee"
                : confirmAction.action === "unarchive"
                ? "Unarchive employee"
                : "Delete employee"}
            </h2>
            <p>
              {confirmAction.action === "archive"
                ? `Are you sure you want to archive ${confirmAction.employee.employee_name}?`
                : confirmAction.action === "unarchive"
                ? `Are you sure you want to unarchive ${confirmAction.employee.employee_name}?`
                : `Are you sure you want to delete ${confirmAction.employee.employee_name}? This action cannot be undone.`}
            </p>
            <button onClick={handleConfirmAction}>
              {confirmAction.action === "archive"
                ? "Archive"
                : confirmAction.action === "unarchive"
                ? "Unarchive"
                : "Delete"}
            </button>
            <button onClick={handleCancelAction}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}