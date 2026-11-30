"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FileUploader, type FileUploadItem } from "@/components/ui/file-uploader";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft, saveStepDraft, readDraft } from "@/lib/employee-new-draft";
import { employeesApi } from "@/api/employees";
import { useAuth } from "@/providers/use-auth";
import { useAlert } from "@/components/ui/alert";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type CoreValues = {
  employee_name: string;
  join_date: string;
  employee_photo: string;
};

export const CORE_DEFAULTS: CoreValues = {
  employee_name: "",
  join_date: "",
  employee_photo: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Core");

export function CorePanel() {
  const { user } = useAuth();
  const consultancyId = user?.scope_id ?? "";

  const form = useForm<CoreValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, CORE_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  const { show } = useAlert();
  const [uploads, setUploads] = useState<FileUploadItem[]>([]);

  // Photo upload
  const uploadFile = (file: File) => {
    const uploadId = crypto.randomUUID();
    const newUpload: FileUploadItem = {
      id: uploadId,
      file,
      status: "uploading",
      progress: 0,
    };

    setUploads((prev) => [...prev, newUpload]);

    const draft = readDraft();
    const ctx = {
      orgId: draft.org_id as string,
      consultancyId: user?.scope_id ?? "",
    };

    employeesApi
      .uploadAvatar(file, ctx, (e) => {
        if (e.total) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploads((prev) =>
            prev.map((u) =>
              u.id === uploadId ? { ...u, progress } : u,
            ),
          );
        }
      })
      .then((response) => {
        const fileUrl = response.data.fileUrl;
        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadId ? { ...u, status: "uploaded", progress: 100 } : u,
          ),
        );
        form.setValue("employee_photo", fileUrl);
      })
      .catch((error) => {
        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadId
              ? { ...u, status: "failed", error: error.message ?? "Upload failed" }
              : u,
          ),
        );
        form.setValue("employee_photo", "");
        show({
          variant: "destructive",
          title: "Upload failed",
          description: error.message ?? "Failed to upload avatar. Please try again.",
        });
      });
  };

  const handleFilesAdded = (files: File[]) => {
    if (files.length > 0) {
      uploadFile(files[0]);
    }
  };

  const handleRemove = (item: FileUploadItem) => {
    setUploads((prev) => prev.filter((u) => u.id !== item.id));
    form.setValue("employee_photo", "");
  };

  const handleRetry = (item: FileUploadItem) => {
    setUploads((prev) =>
      prev.map((u) =>
        u.id === item.id ? { ...u, status: "uploading", progress: 0, error: undefined } : u,
      ),
    );
    uploadFile(item.file);
  };

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="IDENTIFICATION">
          <FormField
            control={form.control}
            name="employee_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Employee name <span className="text-copper">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Ravi Kumar" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="join_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Joining date <span className="text-copper">*</span>
                </FormLabel>
                <FormControl>
                  <DatePickerSegmented
                    label="Joining date"
                    className="w-full"
                    value={field.value}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    align="start"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </FormPanel.Section>

        <FormPanel.Separator />

        <FormPanel.Section title="EMPLOYEE PHOTO">
          <FormField
            control={form.control}
            name="employee_photo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee photo</FormLabel>
                <FormControl>
                  <div>
                    <FileUploader
                      uploads={uploads}
                      onFilesAdded={handleFilesAdded}
                      onRemove={handleRemove}
                      onRetry={handleRetry}
                      multiple={false}
                      accept="image/*"
                      maxSize={5 * 1024 * 1024}
                      zoneTitle="Drop employee photo here"
                      zoneHint="PNG, JPG up to 5 MB"
                    />
                    <input type="hidden" {...field} />
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
