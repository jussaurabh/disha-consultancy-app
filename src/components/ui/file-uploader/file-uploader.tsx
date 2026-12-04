import * as React from "react"
import { Check, FileText, Plus, Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  type FileRejection,
} from "@ui-sdk/react/file-input"
import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/react/progress"

/**
 * DC design system — "17 / File upload" board (DC DESIGN SYSTEM · V1.0), built
 * on @ui-sdk/react/file-input (pick, drop, paste, validation, list keyboard,
 * announcements, form submit) and @ui-sdk/react/progress (the 3px bar).
 *
 * Zone 196: dashed 1.5px dash rule, radius 10, accent 3% wash, chip 44 in
 * accent-soft with an ink glyph. Drag-over swaps the dashes for a solid accent
 * border and deepens the wash to 8% ("Release to import"); a rejected pick
 * turns the line danger and explains itself. Compact zone 68 after a pick.
 * Row 68 on a borderless surface card: tile 36 carries the state color, name
 * 13/600 truncates, meta 12 muted; progress is a 3px accent line on the line
 * track under the meta; Cancel/Retry in accent 600, ✕ 24 hit on done rows.
 * Field 42 is the 04/Inputs shell with an inset Browse button; many files
 * stack as 34 chips under one label with a dashed add row.
 *
 * Fully controlled: the host owns `uploads`/`files` and the real upload
 * transport; the component reports added/removed/rejected and renders
 * per-file status. Rows key on File identity.
 */

type UploadStatus = "ready" | "uploading" | "uploaded" | "failed"

interface FileUploadItem {
  /** Stable id for the host's bookkeeping; the row keys on the File. */
  id: string
  file: File
  /** Display name. Defaults to file.name. */
  name?: string
  /** Bytes. Defaults to file.size. */
  size?: number
  status: UploadStatus
  /** 0–100 while uploading. */
  progress?: number
  /** Remaining-time text like "8s left" while uploading. */
  eta?: string
  /** Extra detail after the size, like "500 rows · ready to review". */
  detail?: string
  /** Failure line; replaces the meta on failed rows. */
  error?: string
  /** Object URL for image preview, if applicable. */
  preview?: string
}

interface FileUploaderReject {
  title: string
  message: string
}

const BUILTIN_REASONS = new Set(["file-type", "file-too-large", "file-too-small", "too-many-files"])

function rejectError(
  rejection: FileRejection,
  rules: { maxSize?: number; minSize?: number; maxFiles?: number; multiple?: boolean },
): FileUploaderReject {
  const { file, reasons } = rejection
  if (reasons.includes("file-too-large")) {
    return {
      title: "That file won't fit",
      message: `${file.name} is ${formatFileSize(file.size)} — the limit is ${formatFileSize(rules.maxSize ?? 0)}`,
    }
  }
  if (reasons.includes("file-type")) {
    return { title: "That file won't work", message: `${file.name} isn't an accepted file type` }
  }
  if (reasons.includes("file-too-small")) {
    return {
      title: "That file won't work",
      message: `${file.name} is under the ${formatFileSize(rules.minSize ?? 0)} minimum`,
    }
  }
  if (reasons.includes("too-many-files")) {
    return rules.multiple
      ? {
          title: "That's too many files",
          message: rules.maxFiles ? `Up to ${rules.maxFiles} files at a time` : `${file.name} didn't land`,
        }
      : { title: "One file at a time", message: `Remove the current file to add ${file.name}` }
  }
  const custom = reasons.find((reason) => !BUILTIN_REASONS.has(reason))
  return { title: "That file won't work", message: custom ? `${file.name}: ${custom}` : `${file.name} didn't pass the checks` }
}

function composeHint(rules: {
  accept?: string | readonly string[]
  maxSize?: number
  minSize?: number
  maxFiles?: number
  multiple?: boolean
}): string {
  const parts: string[] = []
  if (rules.accept) {
    const tokens = (typeof rules.accept === "string"
      ? rules.accept.split(",")
      : [...(rules.accept ?? [])])
      .map((token) => token.trim())
    const extensions = tokens.filter((token) => token.startsWith(".")).map((token) => token.slice(1).toUpperCase())
    parts.push(extensions.length > 0 ? extensions.join(" / ") : tokens.join(" "))
  }
  if (rules.minSize) parts.push(`at least ${formatFileSize(rules.minSize)}`)
  if (rules.maxSize) parts.push(`up to ${formatFileSize(rules.maxSize)}`)
  if (rules.multiple && rules.maxFiles) parts.push(`up to ${rules.maxFiles} files`)
  return parts.join(" · ") || "Any file type"
}

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const zoneBase =
  "flex rounded-lg border-[1.5px] border-dashed border-dash bg-accent/3 outline-none transition-colors duration-150 data-disabled:pointer-events-none data-disabled:border-line data-disabled:bg-background"
const zoneFull = "flex-col items-center px-8 py-9 text-center"
const zoneCompact = "items-center gap-3 px-4 py-[18px] text-left"
const zoneDrag = "data-drag-accept:border-accent data-drag-accept:border-solid data-drag-accept:bg-accent/8"
const zoneReject = "data-drag-reject:border-danger data-drag-reject:bg-danger/4"
const zoneError = "border-danger bg-danger/4"

const chipFull = "flex size-11 shrink-0 items-center justify-center rounded-xl"
const chipCompact = "flex size-8 shrink-0 items-center justify-center rounded-lg"

const browseTrigger = cn(
  "rounded-sm font-semibold text-accent hover:underline focus-visible:underline",
  focusRing,
)

const rowBase = "flex h-17 w-full items-center gap-2.5 rounded-lg bg-surface px-5 text-left"

const textAction = cn(
  "shrink-0 rounded-sm text-[13px] font-semibold leading-4 text-accent hover:underline focus-visible:underline",
  focusRing,
)

const removeButton = cn(
  "flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground",
  focusRing,
)

const fieldShell =
  "flex h-10.5 w-full items-center gap-2 rounded-lg border border-line bg-field pl-3.5 pr-1 outline-none transition-[color,border-color,box-shadow] duration-150 not-data-[dragging]:not-aria-invalid:hover:border-line-strong data-dragging:border-accent aria-invalid:border-destructive data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-background data-disabled:text-muted-foreground/60"

const browseButton = cn(
  "my-[5px] inline-flex h-8 shrink-0 items-center rounded-lg border border-line bg-field px-3 text-[13px] font-semibold leading-4 text-foreground transition-colors duration-150 hover:border-line-strong active:border-line-stronger active:bg-surface-pressed data-disabled:pointer-events-none data-disabled:border-line data-disabled:bg-ground data-disabled:text-muted-foreground",
  focusRing,
)

const chipRow =
  "flex h-8.5 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left data-disabled:opacity-60"

const addRow = cn(
  "flex h-8.5 w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-dash text-[13px] font-semibold leading-4 text-accent transition-colors duration-150 hover:border-accent/50 hover:bg-accent/3 data-disabled:pointer-events-none data-disabled:text-muted-foreground",
  focusRing,
)

function metaText(item: FileUploadItem, size: number): string {
  if (item.status === "uploading") {
    const parts = [formatFileSize(size)]
    if (item.progress != null) parts.push(`${Math.round(item.progress)}%`)
    if (item.eta) parts.push(item.eta)
    return parts.join(" · ")
  }
  return item.detail ? `${formatFileSize(size)} · ${item.detail}` : formatFileSize(size)
}

interface FileUploaderProps extends Omit<React.ComponentProps<"div">, "children" | "onChange" | "onSelect" | "onDrop" | "defaultValue"> {
  uploads: FileUploadItem[]
  onFilesAdded: (files: File[]) => void
  /** ✕, the Delete key, or a file replaced in single mode. */
  onRemove?: (item: FileUploadItem) => void
  onCancel?: (item: FileUploadItem) => void
  onRetry?: (item: FileUploadItem) => void
  onReject?: (rejection: FileRejection) => void
  /**
   * Zone error (the too-big state). Leave undefined to let the last
   * validation rejection show and clear on the next accepted file; pass a
   * value to control it, or null to force it off.
   */
  error?: FileUploaderReject | null
  multiple?: boolean
  accept?: string | readonly string[]
  maxSize?: number
  minSize?: number
  maxFiles?: number
  disabled?: boolean
  required?: boolean
  name?: string
  form?: string
  zoneTitle?: string
  browsePrefix?: string
  browseLabel?: string
  browseSuffix?: string
  /** Rules line under the zone. Composed from accept/maxSize/maxFiles when omitted. */
  zoneHint?: string
  /** Collapse to the 68 strip once files exist. Defaults to !multiple. */
  collapseAfterPick?: boolean
  listLabel?: string
}

function FileUploader({
  uploads,
  onFilesAdded,
  onRemove,
  onCancel,
  onRetry,
  onReject,
  error,
  multiple = false,
  accept,
  maxSize,
  minSize,
  maxFiles,
  disabled,
  required,
  name,
  form,
  zoneTitle = "Drop your CSV file here",
  browsePrefix = "or",
  browseLabel = "browse files",
  browseSuffix = "from your computer",
  zoneHint,
  collapseAfterPick,
  listLabel = "Files",
  className,
  ...props
}: FileUploaderProps) {
  const [rejectedError, setRejectedError] = React.useState<FileUploaderReject | null>(null)
  const showError = error !== undefined ? error : rejectedError
  const compact = (collapseAfterPick ?? !multiple) && uploads.length > 0 && !showError
  const hint = zoneHint ?? composeHint({ accept, maxSize, minSize, maxFiles, multiple })
  const rules = { maxSize, minSize, maxFiles, multiple }

  return (
    <FileInput
      value={uploads.map((upload) => upload.file)}
      multiple={multiple}
      accept={accept}
      maxSize={maxSize}
      minSize={minSize}
      maxFiles={maxFiles}
      disabled={disabled}
      required={required}
      name={name}
      form={form}
      onValueChange={(_value, details) => {
        if (details.added.length > 0) {
          setRejectedError(null)
          onFilesAdded([...details.added] as File[])
        }
        if (details.removed.length > 0) {
          for (const removed of details.removed) {
            const item = uploads.find((upload) => upload.file === removed)
            if (item) onRemove?.(item)
          }
        }
      }}
      onReject={(rejections) => {
        setRejectedError(rejectError(rejections[0], rules))
        onReject?.(rejections[0])
      }}
      className={cn("w-full", className)}
      {...props}
    >
      <FileInputDropzone
        className={(state) =>
          cn(
            zoneBase,
            compact ? zoneCompact : zoneFull,
            zoneDrag,
            zoneReject,
            !state.dragging && showError && zoneError,
          )
        }
      >
        {(state) => {
          const atRest = !state.dragging
          const stateError = atRest ? showError : null
          const chipClasses = state.dragAccept
            ? "bg-accent text-primary-foreground"
            : state.dragReject || stateError
              ? "bg-fail-chip text-danger"
              : "bg-accent-soft text-ink"
          const titleClasses = cn(
            compact ? "text-[13px] leading-4" : "text-[15px] leading-6",
            "font-semibold text-foreground",
            state.dragAccept && "text-accent",
            state.dragReject && "text-danger",
          )
          const chip = (
            <span data-slot="file-uploader-chip" className={cn(compact ? chipCompact : chipFull, chipClasses)}>
              <Upload className={compact ? "size-4" : "size-5"} aria-hidden />
            </span>
          )
          const titleText = state.dragAccept
            ? "Release to import"
            : state.dragReject
              ? "That file won't work"
              : stateError
                ? stateError.title
                : zoneTitle
          const sub = (
            <span
              className={
                compact
                  ? "mt-0.5 block text-xs leading-4 text-muted-foreground"
                  : "mt-1 text-[13px] leading-[18px] text-muted-foreground"
              }
            >
              {browsePrefix}{" "}
              <FileInputTrigger className={browseTrigger}>{browseLabel}</FileInputTrigger>
              {browseSuffix ? ` ${browseSuffix}` : ""}
            </span>
          )
          if (compact) {
            return (
              <>
                {chip}
                <span className="min-w-0">
                  <span className={cn("block", titleClasses)}>{titleText}</span>
                  {sub}
                </span>
              </>
            )
          }
          return (
            <>
              {chip}
              <span className={cn("mt-2 block", titleClasses)}>{titleText}</span>
              {stateError && (
                <span data-slot="file-uploader-reason" className="mt-1 text-[13px] leading-[18px] text-danger">
                  {stateError.message}
                </span>
              )}
              {sub}
              <span className="mt-3.5 text-xs leading-[14px] text-muted-foreground">{hint}</span>
            </>
          )
        }}
      </FileInputDropzone>
      {uploads.length > 0 && (
        <FileInputList aria-label={listLabel} className="mt-2 flex flex-col gap-2">
          <FileInputItem className={rowBase}>
            {({ file }) => {
              const item = uploads.find((upload) => upload.file === file)
              if (!item) return null
              const itemName = item.name ?? file.name
              const size = item.size ?? file.size
              const isImage = item.preview != null
              return (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      (item.status === "uploading" || item.status === "ready") && "bg-accent-soft text-accent",
                      item.status === "uploaded" && "bg-accent text-primary-foreground",
                      item.status === "failed" && "bg-fail-chip text-danger",
                    )}
                  >
                    {isImage ? (
                      <img
                        src={item.preview}
                        alt={itemName}
                        className="size-4.5 rounded"
                      />
                    ) : (
                      item.status === "uploaded" ? (
                        <Check className="size-4.5" />
                      ) : (
                        <FileText className="size-4.5" />
                      )
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold leading-4 text-foreground">
                      {itemName}
                    </span>
                    {item.status === "failed" ? (
                      <span data-slot="file-uploader-reason" className="block text-xs leading-4 text-danger">
                        {item.error ?? "Upload failed — try again"}
                      </span>
                    ) : (
                      <span data-slot="file-uploader-meta" className="block text-xs leading-4 text-muted-foreground">
                        {metaText(item, size)}
                      </span>
                    )}
                    {item.status === "uploading" && (
                      <Progress
                        value={item.progress ?? 0}
                        aria-label={`Uploading ${itemName}`}
                        className="mt-1.5 block"
                      >
                        <ProgressTrack className="h-[3px] overflow-hidden rounded-full bg-line">
                          <ProgressIndicator className="h-full rounded-full bg-accent" />
                        </ProgressTrack>
                      </Progress>
                    )}
                  </span>
                  {item.status === "uploading" && onCancel && (
                    <button
                      type="button"
                      onClick={() => onCancel(item)}
                      aria-label={`Cancel uploading ${itemName}`}
                      className={textAction}
                    >
                      Cancel
                    </button>
                  )}
                  {item.status === "failed" && onRetry && (
                    <button
                      type="button"
                      onClick={() => onRetry(item)}
                      aria-label={`Retry uploading ${itemName}`}
                      className={textAction}
                    >
                      Retry
                    </button>
                  )}
                  {(item.status === "uploaded" || item.status === "ready") && (
                    <FileInputItemRemove className={removeButton}>
                      <X className="size-4" aria-hidden />
                    </FileInputItemRemove>
                  )}
                  {isImage && onRemove && (
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRemove(item)}
                        aria-label={`Remove ${itemName}`}
                        className={cn(
                          "rounded-sm text-[12px] font-medium text-danger hover:text-foreground",
                          focusRing,
                        )}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </>
              )
            }}
          </FileInputItem>
        </FileInputList>
      )}
    </FileInput>
  )
}

interface FileFieldProps extends Omit<React.ComponentProps<"div">, "children" | "onChange" | "onSelect" | "onDrop" | "defaultValue"> {
  files: File[]
  onFilesAdded?: (files: File[]) => void
  onRemove?: (file: File) => void
  onReject?: (rejection: FileRejection) => void
  /** Rendered above the field; names nothing by itself, so pass aria-label too. */
  label?: React.ReactNode
  /** Dyes the shell border destructive, like Input's aria-invalid. */
  invalid?: boolean
  multiple?: boolean
  accept?: string | readonly string[]
  maxSize?: number
  minSize?: number
  maxFiles?: number
  disabled?: boolean
  required?: boolean
  name?: string
  form?: string
  placeholder?: string
  browseLabel?: string
  addLabel?: string
}

function FileField({
  files,
  onFilesAdded,
  onRemove,
  onReject,
  label,
  invalid,
  multiple = false,
  accept,
  maxSize,
  minSize,
  maxFiles,
  disabled,
  required,
  name,
  form,
  placeholder = "No file chosen",
  browseLabel = "Browse",
  addLabel = "Add another file",
  className,
  "aria-label": ariaLabel,
  ...props
}: FileFieldProps) {
  const [rejectedError, setRejectedError] = React.useState<FileUploaderReject | null>(null)
  const showChips = multiple && files.length > 0
  const rules = { maxSize, minSize, maxFiles, multiple }
  const controlName = ariaLabel ?? (typeof label === "string" ? label : undefined)

  return (
    <FileInput
      value={files}
      multiple={multiple}
      accept={accept}
      maxSize={maxSize}
      minSize={minSize}
      maxFiles={maxFiles}
      disabled={disabled}
      required={required}
      name={name}
      form={form}
      onValueChange={(_value, details) => {
        if (details.added.length > 0) {
          setRejectedError(null)
          onFilesAdded?.([...details.added] as File[])
        }
        if (details.removed.length > 0) {
          for (const removed of details.removed) onRemove?.(removed as File)
        }
      }}
      onReject={(rejections) => {
        setRejectedError(rejectError(rejections[0], rules))
        onReject?.(rejections[0])
      }}
      className={cn("w-full", className)}
      {...props}
    >
      {label != null && (
        <span
          data-slot="file-field-label"
          className="mb-1.5 block font-body text-[13px] font-medium leading-4 text-foreground"
        >
          {label}
        </span>
      )}
      {!showChips && (
        <FileInputDropzone className={cn(fieldShell, "text-left")} aria-invalid={invalid || undefined}>
          {files.length === 0 ? (
            <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] text-muted-foreground">
              {placeholder}
            </span>
          ) : (
            <>
              <FileText className="size-4 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold leading-[18px] text-foreground">
                {files[0].name}
              </span>
              <span className="shrink-0 text-xs leading-4 text-muted-foreground">
                {formatFileSize(files[0].size)}
              </span>
              <FileInputItemRemove
                file={files[0]}
                className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
              </FileInputItemRemove>
            </>
          )}
          <FileInputTrigger className={browseButton} aria-label={controlName}>
            {browseLabel}
          </FileInputTrigger>
        </FileInputDropzone>
      )}
      {showChips && (
        <>
          <FileInputList aria-label={controlName ?? "Files"} className="flex flex-col gap-2">
            <FileInputItem className={chipRow}>
              {({ file }) => (
                <>
                  <FileText className="size-4 shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold leading-4 text-foreground">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-xs leading-4 text-muted-foreground">
                    {formatFileSize(file.size)}
                  </span>
                  <FileInputItemRemove className={cn(removeButton, "size-5")}>
                    <X className="size-3.5" aria-hidden />
                  </FileInputItemRemove>
                </>
              )}
            </FileInputItem>
          </FileInputList>
          <FileInputTrigger className={cn(addRow, "mt-2")}>
            <Plus className="size-4" aria-hidden />
            {addLabel}
          </FileInputTrigger>
        </>
      )}
      {rejectedError && (
        <span data-slot="file-field-error" className="mt-1.5 block text-xs leading-4 text-danger">
          {rejectedError.message}
        </span>
      )}
    </FileInput>
  )
}

export { FileUploader, FileField }
export type { FileUploadItem, UploadStatus, FileUploaderReject }
