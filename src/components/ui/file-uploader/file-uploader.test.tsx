/// <reference types="@testing-library/jest-dom" />
import * as React from "react"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { FileField, FileUploader, type FileUploadItem } from "./file-uploader"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

afterEach(() => cleanup())

const csvFile = (name: string) => new File(["company,seats"], name, { type: "text/csv" })

function hiddenInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error("hidden file input not found")
  return input
}

function Host({ maxSize }: { maxSize?: number }) {
  const [uploads, setUploads] = React.useState<FileUploadItem[]>([])
  const nextId = React.useRef(0)
  return (
    <FileUploader
      uploads={uploads}
      onFilesAdded={(files) =>
        setUploads((prev) => [
          ...prev,
          ...files.map((file) => ({ id: `u${++nextId.current}`, file, status: "ready" as const })),
        ])
      }
      onRemove={(item) => setUploads((prev) => prev.filter((upload) => upload.id !== item.id))}
      accept=".csv"
      maxSize={maxSize}
    />
  )
}

describe("FileUploader", () => {
  it("sends picked files to onFilesAdded", async () => {
    const onFilesAdded = vi.fn()
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = render(<FileUploader uploads={[]} onFilesAdded={onFilesAdded} />)
    await user.upload(hiddenInput(container), csvFile("organizations.csv"))
    expect(onFilesAdded).toHaveBeenCalledTimes(1)
    const files = onFilesAdded.mock.calls[0][0] as File[]
    expect(files[0].name).toBe("organizations.csv")
  })

  it("shows the too-big zone for an oversized pick and clears it on the next accepted one", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<Host maxSize={5_000_000} />)
    await user.upload(hiddenInput(document.body), csvFile("organizations.csv"))
    const big = new File([new Uint8Array(5_000_001)], "organizations.csv", { type: "text/csv" })
    await user.upload(hiddenInput(document.body), big)
    expect(screen.getByText("That file won't fit")).toBeInTheDocument()
    expect(screen.getByText(/organizations\.csv is .* — the limit is /)).toBeInTheDocument()
    await user.upload(hiddenInput(document.body), csvFile("small.csv"))
    expect(screen.queryByText("That file won't fit")).not.toBeInTheDocument()
    expect(screen.getByText("Drop your CSV file here")).toBeInTheDocument()
  })

  it("renders rows per status with meta, progress, reason and actions", () => {
    const uploading = csvFile("organizations.csv")
    Object.defineProperty(uploading, "size", { value: 3_200_000 })
    const uploaded = csvFile("ready.csv")
    Object.defineProperty(uploaded, "size", { value: 1_100_000 })
    const failed = csvFile("payroll_march.csv")
    const uploads: FileUploadItem[] = [
      { id: "1", file: uploading, status: "uploading", progress: 64, eta: "8s left" },
      { id: "2", file: uploaded, status: "uploaded", detail: "500 rows · ready to review" },
      { id: "3", file: failed, status: "failed", error: "Row 12 is missing GSTIN" },
    ]
    render(
      <FileUploader uploads={uploads} onFilesAdded={() => {}} onCancel={() => {}} onRetry={() => {}} />,
    )
    expect(screen.getByText(/· 64% · 8s left/)).toBeInTheDocument()
    expect(screen.getByRole("progressbar", { name: "Uploading organizations.csv" })).toBeInTheDocument()
    expect(screen.getByText(/500 rows · ready to review/)).toBeInTheDocument()
    expect(screen.getByText("Row 12 is missing GSTIN")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancel uploading organizations.csv" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Retry uploading payroll_march.csv" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Remove ready.csv" })).toBeInTheDocument()
  })

  it("Cancel and Retry hit the right item", async () => {
    const onCancel = vi.fn()
    const onRetry = vi.fn()
    const user = userEvent.setup()
    const uploading = csvFile("organizations.csv")
    const failed = csvFile("payroll_march.csv")
    const uploads: FileUploadItem[] = [
      { id: "a", file: uploading, status: "uploading", progress: 10 },
      { id: "b", file: failed, status: "failed", error: "boom" },
    ]
    render(
      <FileUploader uploads={uploads} onFilesAdded={() => {}} onCancel={onCancel} onRetry={onRetry} />,
    )
    await user.click(screen.getByRole("button", { name: "Cancel uploading organizations.csv" }))
    await user.click(screen.getByRole("button", { name: "Retry uploading payroll_march.csv" }))
    expect(onCancel).toHaveBeenCalledWith(uploads[0])
    expect(onRetry).toHaveBeenCalledWith(uploads[1])
  })

  it("✕ removes through onRemove", async () => {
    const onRemove = vi.fn()
    const user = userEvent.setup()
    const uploaded = csvFile("ready.csv")
    const uploads: FileUploadItem[] = [{ id: "a", file: uploaded, status: "uploaded" }]
    render(<FileUploader uploads={uploads} onFilesAdded={() => {}} onRemove={onRemove} />)
    await user.click(screen.getByRole("button", { name: "Remove ready.csv" }))
    expect(onRemove).toHaveBeenCalledWith(uploads[0])
  })

  it("Delete on the focused list item removes it", async () => {
    const onRemove = vi.fn()
    const user = userEvent.setup()
    const ready = csvFile("ready.csv")
    const uploads: FileUploadItem[] = [{ id: "a", file: ready, status: "ready" }]
    render(<FileUploader uploads={uploads} onFilesAdded={() => {}} onRemove={onRemove} />)
    await user.tab()
    await user.tab()
    await user.keyboard("{Delete}")
    expect(onRemove).toHaveBeenCalledWith(uploads[0])
  })

  it("single mode replaces the picked file", async () => {
    const onFilesAdded = vi.fn()
    const onRemove = vi.fn()
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const first = csvFile("first.csv")
    const uploads: FileUploadItem[] = [{ id: "a", file: first, status: "ready" }]
    render(
      <FileUploader uploads={uploads} onFilesAdded={onFilesAdded} onRemove={onRemove} />,
    )
    const second = csvFile("second.csv")
    await user.upload(hiddenInput(document.body), second)
    expect(onFilesAdded).toHaveBeenCalledWith([second])
    expect(onRemove).toHaveBeenCalledWith(uploads[0])
  })
})

describe("FileField", () => {
  it("shows the placeholder and Browse when empty", () => {
    render(<FileField files={[]} onFilesAdded={() => {}} aria-label="Supporting documents" />)
    expect(screen.getByText("No file chosen")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Browse" })).toBeInTheDocument()
  })

  it("shows the picked file inline and removes it", async () => {
    const onRemove = vi.fn()
    const user = userEvent.setup()
    const file = csvFile("ready.csv")
    Object.defineProperty(file, "size", { value: 1_100_000 })
    render(<FileField files={[file]} onFilesAdded={() => {}} onRemove={onRemove} aria-label="Docs" />)
    expect(screen.getByText("ready.csv")).toBeInTheDocument()
    expect(screen.getByText(/1\.1 MB/)).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Remove ready.csv" }))
    expect(onRemove).toHaveBeenCalledWith(file)
  })

  it("stacks chips with an add row in multiple mode", async () => {
    const onFilesAdded = vi.fn()
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = render(
      <FileField
        files={[csvFile("salary_register_apr.csv"), csvFile("pf_summary_may.csv")]}
        onFilesAdded={onFilesAdded}
        label="Supporting documents"
        aria-label="Supporting documents"
        multiple
      />,
    )
    expect(screen.getByText("salary_register_apr.csv")).toBeInTheDocument()
    expect(screen.getByText("pf_summary_may.csv")).toBeInTheDocument()
    expect(screen.queryByText("No file chosen")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Add another file/ })).toBeInTheDocument()
    await user.upload(hiddenInput(container), csvFile("pf_summary_jun.csv"))
    expect(onFilesAdded).toHaveBeenCalledTimes(1)
  })

  it("shows the rejection reason below the shell", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<FileField files={[]} onFilesAdded={() => {}} maxSize={5_000_000} aria-label="Docs" />)
    const big = new File([new Uint8Array(5_000_001)], "organizations.csv", { type: "text/csv" })
    await user.upload(hiddenInput(document.body), big)
    expect(screen.getByText(/organizations\.csv is .* — the limit is /)).toBeInTheDocument()
  })
})
