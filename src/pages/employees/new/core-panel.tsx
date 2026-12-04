"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FileUploader, type FileUploadItem } from "@/components/ui/file-uploader";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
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

type CorePanelProps = {
  onAvatarFileChange?: (file: File | null) => void;
  avatarPreviewUrl?: string | null;
};

export function CorePanel({ onAvatarFileChange, avatarPreviewUrl }: CorePanelProps) {
  const form = useForm<CoreValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, CORE_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  const { show } = useAlert();
  const [uploads, setUploads] = useState<FileUploadItem[]>([]);

  // Handle file selection - store file locally, don't upload
  const handleFilesAdded = useCallback((files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      // Validate client-side
      if (file.size > 5 * 1024 * 1024) {
        show({
          variant: "destructive",
          title: "File too large",
          description: "Avatar file must be 5 MB or less.",
        });
        return;
      }
      if (!file.type.startsWith("image/")) {
        show({
          variant: "destructive",
          title: "Invalid file type",
          description: "Avatar must be an image file.",
        });
        return;
      }

      // Create object URL for preview
      const previewUrl = URL.createObjectURL(file);
      
      // Update form value for display
      form.setValue("employee_photo", previewUrl);
      
      // Notify parent about the file
      onAvatarFileChange?.(file);

      // Update uploads state for FileUploader display
      const uploadId = crypto.randomUUID();
      const newUpload: FileUploadItem = {
        id: uploadId,
        file,
        status: "uploaded",
        progress: 100,
      };
      setUploads([newUpload]);
    }
  }, [onAvatarFileChange, show]);

  const handleRemove = useCallback((item: FileUploadItem) => {
    setUploads((prev) => prev.filter((u) => u.id !== item.id));
    form.setValue("employee_photo", "");
    onAvatarFileChange?.(null);
  }, [onAvatarFileChange]);

  const handleRetry = useCallback((item: FileUploadItem) => {
    // For retry, just re-select the same file
    onAvatarFileChange?.(item.file);
  }, [onAvatarFileChange]);

  // Clean up object URL on unmount
  useState(() => {
    return () => {
      if (avatarPreviewUrl && avatarPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  });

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
