import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Plus } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { designationsApi, type Designation } from "@/api/designations";
import { departmentsApi, type Department } from "@/api/departments";
import { useAuth } from "@/providers/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Alert } from "@/components/ui/alert";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SearchableSelect } from "@/components/ui/select/searchable-select";

type ApiError = { response?: { data?: { message?: string } } };

const designationSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(120, "Name must be 120 characters or fewer"),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional(),
  department_id: z.string().optional(),
});

type DesignationFormValues = z.infer<typeof designationSchema>;

function DesignationDialog({
  open,
  orgId,
  consultancyId,
  editing,
  onClose,
  onSuccess,
  departments,
}: {
  open: boolean;
  orgId: string;
  consultancyId: string;
  editing: Designation | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  departments: Department[];
}) {
  const form = useForm<DesignationFormValues>({
    resolver: zodResolver(designationSchema),
    defaultValues: {
      name: "",
      description: "",
      department_id: "",
    },
  });

  const isEditMode = !!editing;
  const mutation = useMutation({
    mutationFn: (values: DesignationFormValues) =>
      isEditMode
        ? designationsApi
            .update(editing._id, values, orgId, consultancyId)
            .then((r) => r.data)
        : designationsApi
            .create({ org_id: orgId, consultancy_id: consultancyId, ...values })
            .then((r) => r.data),
    onSuccess: () => {
      onSuccess(isEditMode ? "Designation updated" : "Designation created");
      form.reset();
      onClose();
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to save designation"
      );
    },
  });

  // Reset form when editing changes
  useEffect(() => {
    if (isEditMode && editing) {
      form.reset({
        name: editing.name,
        description: editing.description ?? "",
        department_id: editing.department_id ?? "",
      });
    }
  }, [isEditMode, editing, form]);

  const departmentOptions = departments
    .filter((d) => !d.is_archived)
    .map((d) => ({ value: d._id, label: d.name }));

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit designation" : "Create designation"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the designation details."
              : "Add a new designation to this organization."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Machine Operator"
                      {...field}
                      maxLength={120}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Optional description"
                      {...field}
                      maxLength={500}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="department_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department (Optional)</FormLabel>
                  <FormControl>
                    <SearchableSelect
                      options={departmentOptions}
                      placeholder="Select department…"
                      searchPlaceholder="Type to filter departments…"
                      value={field.value || ""}
                      onValueChange={(value) => field.onChange(value)}
                      disabled={mutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? isEditMode
                    ? "Saving…"
                    : "Creating…"
                  : isEditMode
                    ? "Save"
                    : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function OrgDesignationsSection({ orgId }: { orgId: string }) {
  const { hasPermission, user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [listError, setListError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Designation | null>(null);
  const [archiveRow, setArchiveRow] = useState<Designation | null>(null);
  const [deleteRow, setDeleteRow] = useState<Designation | null>(null);

  const consultancyId = user?.scope_id ?? "";
  const canCreate = hasPermission("designation:create");

  const handleSuccess = (message: string) => {
    toast.success(message);
    queryClient.invalidateQueries({ queryKey: ["designations", orgId] });
  };

  // Fetch departments for the SearchableSelect
  const { data: departmentsResponse } = useQuery({
    queryKey: ["departments", orgId, "all"],
    queryFn: () =>
      departmentsApi
        .list({ org_id: orgId, consultancy_id: consultancyId, limit: 100 })
        .then((r) => r.data.data),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  const departments = departmentsResponse ?? [];

  const {
    data: response,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["designations", orgId, page],
    queryFn: () =>
      designationsApi
        .list({ org_id: orgId, consultancy_id: consultancyId, page, limit: 20 })
        .then((r) => r.data),
  });

  // Handle query errors
  useEffect(() => {
    if (isError) {
      setListError(
        (response as unknown as ApiError)?.response?.data?.message ??
          "Failed to load designations",
      );
    } else {
      setListError(null);
    }
  }, [isError, response]);

  const designations = response?.data ?? [];
  const totalPages = response?.totalPages ?? 1;

  const archiveMutation = useMutation({
    mutationFn: (id: string) =>
      designationsApi.archive(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Designation archived");
      queryClient.invalidateQueries({ queryKey: ["designations", orgId] });
      setArchiveRow(null);
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to archive designation"
      );
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: (id: string) =>
      designationsApi.unarchive(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Designation unarchived");
      queryClient.invalidateQueries({ queryKey: ["designations", orgId] });
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to unarchive designation"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      designationsApi.delete(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Designation deleted");
      queryClient.invalidateQueries({ queryKey: ["designations", orgId] });
      setDeleteRow(null);
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to delete designation"
      );
    },
  });

  return (
    <div data-testid="designations-section" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Designations</h2>
          <p className="text-sm text-muted-foreground">
            Job titles used across this organization's employees.
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setEditing(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="size-4" />
            Create
          </Button>
        )}
      </div>

      {listError && (
        <Alert
          variant="destructive"
          title="List failed"
          onClose={() => setListError(null)}
        >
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

      {!isLoading && designations.length === 0 && (
        <EmptyState
          variant="no-data"
          title="No designations yet"
          subTitle="Create the first designation to get started."
        />
      )}

      {!isLoading && designations.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created at</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {designations.map((row) => (
              <TableRow
                key={row._id}
                className={`${row.is_archived ? "opacity-50" : ""}`}
              >
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {row.department_name ?? "—"}
                </TableCell>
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
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        aria-label="Open actions"
                      >
                        <MoreVertical className="size-4" />
                        <span className="sr-only">Open actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {hasPermission("designation:update") && (
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(row);
                            setCreateOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                      )}
                      {hasPermission("designation:archive") &&
                        !row.is_archived && (
                          <DropdownMenuItem onClick={() => setArchiveRow(row)}>
                            Archive
                          </DropdownMenuItem>
                        )}
                      {hasPermission("designation:unarchive") &&
                        row.is_archived && (
                          <DropdownMenuItem
                            onClick={() => unarchiveMutation.mutate(row._id)}
                          >
                            Unarchive
                          </DropdownMenuItem>
                        )}
                      {hasPermission("designation:delete") && (
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteRow(row)}
                        >
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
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

      {/* Create/Edit Dialog */}
      <DesignationDialog
        open={createOpen}
        orgId={orgId}
        consultancyId={consultancyId}
        editing={editing}
        onClose={() => {
          setCreateOpen(false);
          setEditing(null);
        }}
        onSuccess={handleSuccess}
        departments={departments}
      />

      {/* Archive confirmation dialog */}
      <Dialog
        open={!!archiveRow}
        onOpenChange={(open) => {
          if (!open) setArchiveRow(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Archive "{archiveRow?.name ?? "this designation"}"
            </DialogTitle>
            <DialogDescription>
              Archiving hides it from active lists. Designations with
              subordinate designations cannot be archived.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={archiveMutation.isPending}
              onClick={() =>
                archiveRow && archiveMutation.mutate(archiveRow._id)
              }
            >
              {archiveMutation.isPending ? "Archiving…" : "Archive"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteRow}
        onOpenChange={(open) => {
          if (!open) setDeleteRow(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete "{deleteRow?.name ?? "this designation"}"
            </DialogTitle>
            <DialogDescription>
              This permanently deletes the designation. Designations with
              assigned employees cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteRow && deleteMutation.mutate(deleteRow._id)}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
