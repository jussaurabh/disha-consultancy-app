import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Plus } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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

type ApiError = { response?: { data?: { message?: string } } };

const departmentSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(120, "Name must be 120 characters or fewer"),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional(),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

function DepartmentDialog({
  open,
  orgId,
  consultancyId,
  editing,
  onClose,
  onSuccess,
}: {
  open: boolean;
  orgId: string;
  consultancyId: string;
  editing: Department | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "", description: "" },
  });

  const isEditMode = !!editing;
  const mutation = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      isEditMode
        ? departmentsApi
            .update(editing._id, values, orgId, consultancyId)
            .then((r) => r.data)
        : departmentsApi
            .create({ org_id: orgId, consultancy_id: consultancyId, ...values })
            .then((r) => r.data),
    onSuccess: () => {
      onSuccess(isEditMode ? "Department updated" : "Department created");
      form.reset();
      onClose();
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to save department"
      );
    },
  });

  // Reset form when editing changes
  useEffect(() => {
    if (isEditMode && editing) {
      form.reset({
        name: editing.name,
        description: editing.description ?? "",
      });
    }
  }, [isEditMode, editing, form]);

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
            {isEditMode ? "Edit department" : "Create department"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the department details."
              : "Add a new department to this organization."}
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
                      placeholder="e.g., Production"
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

export default function OrgDepartmentsSection({ orgId }: { orgId: string }) {
  const { hasPermission, user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [listError, setListError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [archiveRow, setArchiveRow] = useState<Department | null>(null);
  const [deleteRow, setDeleteRow] = useState<Department | null>(null);

  const consultancyId = user?.scope_id ?? "";
  const canCreate = hasPermission("department:create");

  const handleSuccess = (message: string) => {
    toast.success(message);
    queryClient.invalidateQueries({ queryKey: ["departments", orgId] });
  };

  const {
    data: response,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["departments", orgId, page],
    queryFn: () =>
      departmentsApi
        .list({ org_id: orgId, consultancy_id: consultancyId, page, limit: 20 })
        .then((r) => r.data),
  });

  // Handle query errors
  useEffect(() => {
    if (isError) {
      setListError(
        (response as unknown as ApiError)?.response?.data?.message ??
          "Failed to load departments",
      );
    } else {
      setListError(null);
    }
  }, [isError, response]);

  const departments = response?.data ?? [];
  const totalPages = response?.totalPages ?? 1;

  const archiveMutation = useMutation({
    mutationFn: (id: string) =>
      departmentsApi.archive(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Department archived");
      queryClient.invalidateQueries({ queryKey: ["departments", orgId] });
      setArchiveRow(null);
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to archive department"
      );
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: (id: string) =>
      departmentsApi.unarchive(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Department unarchived");
      queryClient.invalidateQueries({ queryKey: ["departments", orgId] });
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to unarchive department"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentsApi.delete(id, orgId, consultancyId),
    onSuccess: () => {
      toast.success("Department deleted");
      queryClient.invalidateQueries({ queryKey: ["departments", orgId] });
      setDeleteRow(null);
    },
    onError: (error) => {
      toast.error(
        (error as ApiError)?.response?.data?.message ?? "Failed to delete department"
      );
    },
  });

  return (
    <div data-testid="departments-section" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Departments</h2>
          <p className="text-sm text-muted-foreground">
            Teams and cost centres for this organization.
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

      {!isLoading && departments.length === 0 && (
        <EmptyState
          variant="no-data"
          title="No departments yet"
          subTitle="Create the first department to get started."
        />
      )}

      {!isLoading && departments.length > 0 && (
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
                className={`${row.is_archived ? "opacity-50" : ""}`}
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
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" className="size-8">
                        <MoreVertical className="size-4" />
                        <span className="sr-only">Open actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {hasPermission("department:update") && (
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(row);
                            setCreateOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                      )}
                      {hasPermission("department:archive") &&
                        !row.is_archived && (
                          <DropdownMenuItem onClick={() => setArchiveRow(row)}>
                            Archive
                          </DropdownMenuItem>
                        )}
                      {hasPermission("department:unarchive") &&
                        row.is_archived && (
                          <DropdownMenuItem
                            onClick={() => unarchiveMutation.mutate(row._id)}
                          >
                            Unarchive
                          </DropdownMenuItem>
                        )}
                      {hasPermission("department:delete") && (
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
      <DepartmentDialog
        open={createOpen}
        orgId={orgId}
        consultancyId={consultancyId}
        editing={editing}
        onClose={() => {
          setCreateOpen(false);
          setEditing(null);
        }}
        onSuccess={handleSuccess}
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
              Archive "{archiveRow?.name ?? "this department"}"
            </DialogTitle>
            <DialogDescription>
              Archiving hides it from active lists. Departments with active
              child departments cannot be archived.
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
              Delete "{deleteRow?.name ?? "this department"}"
            </DialogTitle>
            <DialogDescription>
              This permanently deletes the department. Departments with child
              departments or assigned employees cannot be deleted.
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
