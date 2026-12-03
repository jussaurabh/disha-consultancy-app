import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileField, FileUploader, type FileUploadItem } from "./file-uploader";

/**
 * DC design system — "17 / File upload" board applied to
 * @ui-sdk/react/file-input + progress.
 *
 * Every board section: drop zone (at rest, drag over, too big), file rows
 * (uploading, uploaded, failed), field + chip (empty, chosen, chip list + add),
 * and the composed zone + list flows. Fully controlled — stories wire the
 * callbacks the way a host app would; the interactive story simulates an
 * upload with a timer.
 */
const meta = {
  title: "UI/File Uploader",
  component: FileUploader,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Drop zone + file rows over @ui-sdk/react/file-input. Zone 196 (dashed 1.5px, accent 3% wash, chip 44) collapses to the 68 strip after a pick in single mode; drag-over goes solid accent with an 8% wash ('Release to import'); a rejected pick turns the line danger and explains itself. Rows 68 on surface cards with a 3px accent progress line; Field 42 + Browse and 34 chips cover the form flow. The host owns the upload transport — the component reports added/removed/rejected and renders status.",
      },
    },
  },
} satisfies Meta<typeof FileUploader>;

export default meta;
type Story = StoryObj<typeof meta>;

const csvType = { type: "text/csv" };
const boardHint = "CSV · up to 5 MB · one company per row · 500 rows max";

export const ZoneAtRest: Story = {
  name: "Zone — at rest",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => (
    <div className="w-[31.5rem]">
      <FileUploader
        uploads={[]}
        onFilesAdded={() => {}}
        accept=".csv"
        maxSize={5_000_000}
        zoneHint={boardHint}
      />
    </div>
  ),
};

export const ZoneDragOver: Story = {
  name: "Zone — drag over",
  parameters: {
    docs: {
      description: {
        story:
          "Dispatches a synthetic dragenter with a CSV file so the zone holds its drag-over state for the screenshot. In the app the state follows the real drag.",
      },
    },
  },
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    React.useEffect(() => {
      const zone = document.querySelector('[data-slot="file-input-dropzone"]');
      if (!zone) return;
      const transfer = new DataTransfer();
      transfer.items.add(
        new File(["company,seats"], "organizations.csv", csvType),
      );
      zone.dispatchEvent(
        new DragEvent("dragenter", { bubbles: true, dataTransfer: transfer }),
      );
      zone.dispatchEvent(
        new DragEvent("dragover", { bubbles: true, dataTransfer: transfer }),
      );
    }, []);
    return (
      <div className="w-[31.5rem]">
        <FileUploader
          uploads={[]}
          onFilesAdded={() => {}}
          accept=".csv"
          maxSize={5_000_000}
          zoneHint={boardHint}
        />
      </div>
    );
  },
};

export const ZoneTooBig: Story = {
  name: "Zone — too big",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => (
    <div className="w-[31.5rem]">
      <FileUploader
        uploads={[]}
        onFilesAdded={() => {}}
        accept=".csv"
        maxSize={5_000_000}
        zoneHint={boardHint}
        error={{
          title: "That file won't fit",
          message: "organizations.csv is 8.2 MB — the limit is 5 MB",
        }}
      />
    </div>
  ),
};

const uploadingFile = new File(
  [new Uint8Array(3_200_000)],
  "organizations.csv",
  csvType,
);
const uploadedFile = new File(
  [new Uint8Array(1_100_000)],
  "organizations.csv",
  csvType,
);
const failedFile = new File(["row"], "payroll_march.csv", csvType);
const imageFile = new File([new Uint8Array(1000)], "logo.png", {
  type: "image/png",
});

export const RowsStates: Story = {
  name: "Rows — three states",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const uploads: FileUploadItem[] = [
      {
        id: "1",
        file: uploadingFile,
        status: "uploading",
        progress: 64,
        eta: "8s left",
      },
      {
        id: "2",
        file: uploadedFile,
        status: "uploaded",
        detail: "500 rows · ready to review",
      },
      {
        id: "3",
        file: failedFile,
        status: "failed",
        error: "Row 12 is missing GSTIN",
      },
    ];
    return (
      <div className="w-[31.5rem]">
        <FileUploader
          uploads={uploads}
          onFilesAdded={() => {}}
          onRemove={() => {}}
          onCancel={() => {}}
          onRetry={() => {}}
        />
      </div>
    );
  },
};

export const FieldEmpty: Story = {
  name: "Field — empty",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => (
    <div className="w-96">
      <FileField
        files={[]}
        onFilesAdded={() => {}}
        label="Supporting documents"
        aria-label="Supporting documents"
      />
    </div>
  ),
};

export const FieldChosen: Story = {
  name: "Field — file chosen",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const [files, setFiles] = React.useState<File[]>([uploadedFile]);
    return (
      <div className="w-96">
        <FileField
          files={files}
          onFilesAdded={(next) => setFiles(next)}
          onRemove={() => setFiles([])}
          label="Supporting documents"
          aria-label="Supporting documents"
        />
      </div>
    );
  },
};

export const FieldChipList: Story = {
  name: "Field — chip list + add",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const [files, setFiles] = React.useState<File[]>([
      new File(["apr"], "salary_register_apr.csv", csvType),
      new File(["may"], "pf_summary_may.csv", csvType),
    ]);
    return (
      <div className="w-96">
        <FileField
          files={files}
          onFilesAdded={(next) => setFiles((prev) => [...prev, ...next])}
          onRemove={(file) =>
            setFiles((prev) => prev.filter((f) => f !== file))
          }
          label="Supporting documents"
          aria-label="Supporting documents"
          multiple
        />
      </div>
    );
  },
};

export const ComposedAfterPick: Story = {
  name: "Composed — after the pick",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => (
    <div className="w-[31.5rem]">
      <FileUploader
        uploads={[
          {
            id: "1",
            file: uploadedFile,
            status: "uploaded",
            detail: "500 rows · ready to review",
          },
        ]}
        onFilesAdded={() => {}}
        onRemove={() => {}}
        accept=".csv"
        maxSize={5_000_000}
        zoneHint={boardHint}
      />
    </div>
  ),
};

export const ComposedDialogFlow: Story = {
  name: "Composed — dialog flow",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const uploads: FileUploadItem[] = [
      {
        id: "1",
        file: uploadedFile,
        status: "uploaded",
        detail: "500 rows · ready to review",
      },
      {
        id: "2",
        file: new File([new Uint8Array(12_000)], "pf_summary.csv", csvType),
        status: "uploading",
        progress: 41,
        eta: "3s left",
      },
    ];
    return (
      <div className="w-[31.5rem]">
        <FileUploader
          uploads={uploads}
          onFilesAdded={() => {}}
          onRemove={() => {}}
          onCancel={() => {}}
          multiple
          accept=".csv"
          maxSize={5_000_000}
          zoneTitle="Drop more files here"
          browseSuffix="— same CSV rules apply"
          zoneHint={boardHint}
        />
      </div>
    );
  },
};

export const Interactive: Story = {
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const [uploads, setUploads] = React.useState<FileUploadItem[]>([]);
    const nextId = React.useRef(0);

    React.useEffect(() => {
      if (!uploads.some((upload) => upload.status === "uploading")) return;
      const timer = setInterval(() => {
        setUploads((prev) =>
          prev.map((upload) =>
            upload.status === "uploading"
              ? (upload.progress ?? 0) + 10 >= 100
                ? { ...upload, status: "uploaded", progress: undefined }
                : { ...upload, progress: (upload.progress ?? 0) + 10 }
              : upload,
          ),
        );
      }, 400);
      return () => clearInterval(timer);
    }, [uploads]);

    return (
      <div className="w-[31.5rem]">
        <FileUploader
          uploads={uploads}
          onFilesAdded={(files) =>
            setUploads((prev) => [
              ...prev,
              ...files.map((file) => ({
                id: `file-${++nextId.current}`,
                file,
                status: "uploading" as const,
                progress: 0,
              })),
            ])
          }
          onRemove={(item) =>
            setUploads((prev) => prev.filter((upload) => upload.id !== item.id))
          }
          onCancel={(item) =>
            setUploads((prev) => prev.filter((upload) => upload.id !== item.id))
          }
          onRetry={(item) =>
            setUploads((prev) =>
              prev.map((upload) =>
                upload.id === item.id
                  ? {
                      ...upload,
                      status: "uploading",
                      progress: 0,
                      error: undefined,
                    }
                  : upload,
              ),
            )
          }
          accept=".csv"
          maxSize={5_000_000}
          zoneHint={boardHint}
        />
      </div>
    );
  },
};

export const Dark: Story = {
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => (
    <div className="flex flex-col gap-10 rounded-lg bg-ground p-8">
      <div className="dark flex w-[31.5rem] flex-col gap-10">
        <FileUploader
          uploads={[]}
          onFilesAdded={() => {}}
          accept=".csv"
          maxSize={5_000_000}
          zoneHint={boardHint}
        />
        <FileUploader
          uploads={[
            {
              id: "1",
              file: uploadingFile,
              status: "uploading",
              progress: 64,
              eta: "8s left",
            },
            {
              id: "2",
              file: uploadedFile,
              status: "uploaded",
              detail: "500 rows · ready to review",
            },
            {
              id: "3",
              file: failedFile,
              status: "failed",
              error: "Row 12 is missing GSTIN",
            },
          ]}
          onFilesAdded={() => {}}
          onRemove={() => {}}
          onCancel={() => {}}
          onRetry={() => {}}
        />
        <FileField
          files={[uploadedFile]}
          onFilesAdded={() => {}}
          onRemove={() => {}}
          label="Supporting documents"
          aria-label="Supporting documents"
        />
      </div>
    </div>
  ),
};

export const ImagePreview: Story = {
  name: "Image — preview",
  args: { uploads: [], onFilesAdded: () => {} },
  render: () => {
    const [uploads, setUploads] = React.useState<FileUploadItem[]>([
      {
        id: "1",
        file: imageFile,
        status: "uploaded",
        preview: URL.createObjectURL(imageFile),
      },
    ]);
    return (
      <div className="w-[31.5rem]">
        <FileUploader
          uploads={uploads}
          onFilesAdded={() => {}}
          onRemove={(item) =>
            setUploads((prev) => prev.filter((upload) => upload.id !== item.id))
          }
          onCancel={() => {}}
          onRetry={() => {}}
          // accept=".png"
          maxSize={5_000_000}
          zoneHint="Image · up to 5 MB"
        />
      </div>
    );
  },
};
