"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { FileUploader, type FileUploadItem } from "@/components/ui/file-uploader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft, readDraft } from "@/lib/employee-new-draft";
import { useAuth } from "@/providers/use-auth";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";
import { employeesApi } from "@/api/employees";
import { useAlert } from "@/components/ui/alert";

export type PhotoValues = {
  employee_photo: string;
};

export const PHOTO_DEFAULTS: PhotoValues = {
  employee_photo: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Photo");

export function PhotoPanel() {
  const form = useForm<PhotoValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, PHOTO_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);
  const { user } = useAuth();
  const { show } = useAlert();
  const [uploads, setUploads] = useState<FileUploadItem[]>([]);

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
            prev.map((u) => (u.id === uploadId ? { ...u, progress } : u)),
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
    // Reset the item to uploading state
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
                    {/* Hidden input to keep the form value in sync for validation/draft */}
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
