import { useEffect, useRef } from "react";
import { useForm, useFormState } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import type { EmployeeDetail, UpdateEmployeeBody } from "@/api/employees";
import type { Department } from "@/api/departments";
import type { Designation } from "@/api/designations";
import { DetailSection } from "@/components/ui/detail-section";
import { DetailRow, DetailRowValue, SectionBandActions } from "@/pages/organizations/detail/detail-shared";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { Switch } from "@/components/ui/switch";
import type { EmployeeFieldDef, EmployeeSectionDef } from "./sections";

// --- value helpers -------------------------------------------------------

const DYNAMIC_REF_OPTIONS: Record<string, "departments" | "designations"> = {
  department_id: "departments",
  designation_id: "designations",
};

function displayValue(
  field: EmployeeFieldDef,
  employee: EmployeeDetail,
  departments: Department[],
  designations: Designation[],
): string {
  const raw = (employee as unknown as Record<string, unknown>)[field.key];

  if (field.type === "boolean") {
    return raw ? "Yes" : "No";
  }
  if (field.type === "date") {
    return typeof raw === "number" ? format(new Date(raw), "dd MMM yyyy") : "—";
  }
  if (field.type === "select") {
    const value = raw == null ? "" : String(raw);
    if (!value) return "—";
    if (DYNAMIC_REF_OPTIONS[field.key] === "departments") {
      return departments.find((d) => d._id === value)?.name ?? value;
    }
    if (DYNAMIC_REF_OPTIONS[field.key] === "designations") {
      return designations.find((d) => d._id === value)?.name ?? value;
    }
    return value;
  }
  const str = raw == null ? "" : String(raw);
  return str || "—";
}

function toFormValues(
  fields: EmployeeFieldDef[],
  employee: EmployeeDetail,
): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = (employee as unknown as Record<string, unknown>)[field.key];
    if (field.type === "boolean") {
      values[field.key] = Boolean(raw);
    } else if (field.type === "date") {
      values[field.key] = typeof raw === "number" ? format(new Date(raw), "yyyy-MM-dd") : "";
    } else {
      values[field.key] = raw == null ? "" : String(raw);
    }
  }
  return values;
}

function zodSchemaFor(fields: EmployeeFieldDef[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    if (field.type === "boolean") {
      shape[field.key] = z.boolean().optional();
      continue;
    }
    let schema: z.ZodString | z.ZodOptional<z.ZodString> = z.string();
    if (field.required) {
      schema = schema.min(1, `${field.label} is required`);
    }
    if (field.pattern) {
      const pattern = field.pattern;
      const message = field.patternMessage ?? `${field.label} is invalid`;
      schema = schema.refine((v: string) => !v || pattern.test(v.trim()), message);
    }
    if (!field.required) {
      schema = schema.optional();
    }
    shape[field.key] = schema;
  }
  return z.object(shape);
}

// Converts dirty form values into a PATCH body. Dates go back to epoch ms;
// cleared strings become null (backend @IsOptional accepts null and the
// update service sets it). Only dirty fields are sent.
function buildPatchBody(
  fields: EmployeeFieldDef[],
  values: Record<string, string | boolean>,
  dirtyFields: Partial<Record<string, boolean>>,
): UpdateEmployeeBody {
  const body: Record<string, unknown> = {};
  for (const field of fields) {
    if (!dirtyFields[field.key]) continue;
    const value = values[field.key];
    if (field.type === "date") {
      const str = String(value ?? "").trim();
      if (str) body[field.key] = new Date(str).getTime();
    } else if (field.type === "boolean") {
      body[field.key] = Boolean(value);
    } else {
      const str = String(value ?? "").trim();
      body[field.key] = str === "" ? null : field.key === "ifsc_code" ? str.toUpperCase() : str;
    }
  }
  return body as UpdateEmployeeBody;
}

// --- component -----------------------------------------------------------

export function EmployeeSection({
  section,
  employee,
  canEdit,
  isEditing,
  onEditOpen,
  onEditClose,
  onDirtyChange,
  departments,
  designations,
  onSave,
}: {
  section: EmployeeSectionDef;
  employee: EmployeeDetail;
  canEdit: boolean;
  isEditing: boolean;
  onEditOpen: () => void;
  onEditClose: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
  departments: Department[];
  designations: Designation[];
  onSave: (body: UpdateEmployeeBody) => Promise<void>;
}) {
  type Values = Record<string, string | boolean>;
  const form = useForm<Values>({
    // Schema is derived from the section config; validate on submit only.
    resolver: (values) => {
      const result = zodSchemaFor(section.fields).safeParse(values);
      if (result.success) return { values, errors: {} };
      const errors: Record<string, { type: string; message: string }> = {};
      for (const issue of result.error.issues) {
        errors[String(issue.path[0])] = { type: issue.code, message: issue.message };
      }
      return { values: {}, errors };
    },
    defaultValues: toFormValues(section.fields, employee),
  });

  const { isDirty, dirtyFields } = useFormState({ control: form.control });

  // Reset the form whenever the underlying employee changes (e.g. after PATCH)
  useEffect(() => {
    form.reset(toFormValues(section.fields, employee));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee]);

  // Track dirty state - only notify parent when it actually changes
  const prevIsDirtyRef = useRef(isDirty);
  useEffect(() => {
    if (isDirty !== prevIsDirtyRef.current) {
      prevIsDirtyRef.current = isDirty;
      onDirtyChange?.(isDirty);
    }
  }, [isDirty, onDirtyChange]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const body = buildPatchBody(section.fields, values, dirtyFields);
    if (Object.keys(body).length === 0) {
      onEditClose();
      return;
    }
    try {
      await onSave(body);
      onEditClose();
    } catch {
      // Error toast is handled by the parent mutation
    }
  });

  return (
    <DetailSection
      title={section.title}
      description={section.description}
      action={
        <SectionBandActions
          formId={`employee-section-${section.id}-form`}
          isEditing={isEditing}
          canEdit={canEdit}
          isPending={form.formState.isSubmitting}
          onEditOpen={onEditOpen}
          onEditClose={onEditClose}
          onReset={() => form.reset()}
        />
      }
    >
      <Form {...form}>
        <form
          id={`employee-section-${section.id}-form`}
          onSubmit={handleSubmit}
        >
          {isEditing ? (
            <div data-slot="detail-band-edit">
              {section.fields.map((field) => (
                <DetailRow
                  key={field.key}
                  label={field.label}
                  required={field.required}
                >
                  <FormField
                    control={form.control}
                    name={field.key}
                    render={({ field: formField }) => (
                      <FormItem className="w-full">
                        <FormControl>
                          {field.type === "boolean" ? (
                            <Switch
                              checked={Boolean(formField.value)}
                              onCheckedChange={(checked) => formField.onChange(checked)}
                            />
                          ) : field.type === "date" ? (
                            <DatePickerSegmented
                              label={field.label}
                              className="w-full"
                              value={String(formField.value ?? "")}
                              onValueChange={(value) => formField.onChange(value ?? "")}
                              align="start"
                            />
                          ) : field.type === "select" ? (
                            <Select
                              value={String(formField.value ?? "") || undefined}
                              onValueChange={(value) => formField.onChange(value)}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue
                                    placeholder={`Select ${field.label.toLowerCase()}`}
                                  />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {DYNAMIC_REF_OPTIONS[field.key] === "departments" &&
                                  departments.map((d) => (
                                    <SelectItem key={d._id} value={d._id}>
                                      {d.name}
                                    </SelectItem>
                                  ))}
                                {DYNAMIC_REF_OPTIONS[field.key] === "designations" &&
                                  designations.map((d) => (
                                    <SelectItem key={d._id} value={d._id}>
                                      {d.name}
                                    </SelectItem>
                                  ))}
                                {field.options?.map((option) => (
                                  <SelectItem key={option} value={option}>
                                    {option}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Input
                              placeholder={field.label}
                              {...formField}
                              value={String(formField.value ?? "")}
                            />
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </DetailRow>
              ))}
            </div>
          ) : (
            <div>
              {section.fields.map((field) => {
                const display = displayValue(field, employee, departments, designations);
                return (
                  <DetailRow key={field.key} label={field.label} required={field.required}>
                    <DetailRowValue muted={display === "—"}>{display}</DetailRowValue>
                  </DetailRow>
                );
              })}
            </div>
          )}
        </form>
      </Form>
    </DetailSection>
  );
}
