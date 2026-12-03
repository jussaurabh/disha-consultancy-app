"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { ChevronDownIcon, SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { DashRing } from "../dash-ring"
import { selectPanelClasses, selectRowClasses } from "../select"

/** Distance (px) from the list bottom that fires onLoadMore. */
const LOAD_MORE_THRESHOLD = 40

/**
 * DC design system — Paper "dc" file · frame "3PL-1" (Assign manager).
 *
 * A select-style trigger that opens a panel with a search field on top and
 * filterable rows below. Picking a row closes the panel and mirrors its
 * label into the trigger. The selected row tints accent-soft with no check.
 * `defaultOption` pre-selects an option whose label shows in the trigger
 * before the user interacts. Shares the select panel/row classes so all
 * select shells stay one system.
 *
 * Sync mode (default): typing filters the given options client-side.
 *
 * Async mode (pass onSearchChange): the parent owns the API. Typing fires
 * onSearchChange after searchDebounceMs (default 300); the parent re-queries
 * the API and replaces options — client-side filtering is off, server
 * results show as-is. Reopening the panel resets the query and re-queries
 * page one. While `loading`, a DashRing row shows at the list end. When
 * `hasMore` is true, scrolling to (or a list too short to scroll) the
 * bottom fires onLoadMore once per completed load; the parent appends the
 * next page to options. The last picked option stays cached so the trigger
 * keeps its label across re-queries that no longer include it.
 */
export type SearchableDropdownOption = {
  value: string
  label: string
  disabled?: boolean
}

export type SearchableDropdownProps = {
  options: SearchableDropdownOption[]
  /** Option pre-selected before the user interacts; its label shows in the trigger. */
  defaultOption?: SearchableDropdownOption
  value?: string
  onValueChange?: (value: string) => void
  /** Trigger text when nothing is selected and no defaultOption is given. */
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  className?: string
  contentClassName?: string
  /** Icon shown before the label in the trigger. */
  leadingIcon?: React.ReactNode
  /** Fires (debounced) as the user types; passing it switches to async mode and turns client-side filtering off. */
  onSearchChange?: (query: string) => void
  /** Debounce for onSearchChange in ms. Default 300. */
  searchDebounceMs?: number
  /** True while the parent fetches a page; shows a DashRing row at the list end. */
  loading?: boolean
  /** True while more pages exist; gates onLoadMore. */
  hasMore?: boolean
  /** Fires when the list reaches (or cannot fill) the bottom; the parent appends the next page to options. */
  onLoadMore?: () => void
} & React.ComponentProps<typeof PopoverPrimitive.Root> & { "data-testid"?: string }

function SearchableDropdown({
  options,
  defaultOption,
  value,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  disabled = false,
  className,
  contentClassName,
  leadingIcon,
  onSearchChange,
  searchDebounceMs = 300,
  loading = false,
  hasMore = false,
  onLoadMore,
  "data-testid": testId,
  ...props
}: SearchableDropdownProps) {
  const listId = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [active, setActive] = React.useState(0)

  const isAsync = onSearchChange !== undefined

  const isControlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultOption?.value)
  const selectedValue = isControlled ? value : internal
  // Cache of the option picked in this session — keeps the trigger label
  // stable when a re-query replaces options without the selected value.
  const [pickedOption, setPickedOption] = React.useState(defaultOption)
  const selectedOption =
    options.find((option) => option.value === selectedValue) ??
    (pickedOption && pickedOption.value === selectedValue ? pickedOption : undefined)

  // Async mode trusts the server result; sync mode filters client-side.
  const filtered = isAsync
    ? options
    : options.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
      )
  const enabled = filtered.filter((option) => !option.disabled)

  React.useEffect(() => setActive(0), [search, open])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    // Opening starts a fresh query so the full list shows again. In async
    // mode the reset flows back to the parent through the debounced effect.
    if (next) {
      setSearch("")
      listRef.current?.scrollTo(0, 0)
    }
  }

  // Move focus into the panel's search field once it mounts.
  React.useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // Latest-ref holders keep the debounce timer and scroll guard stable even
  // when the parent re-creates its callbacks every render.
  const onSearchChangeRef = React.useRef(onSearchChange)
  onSearchChangeRef.current = onSearchChange
  const onLoadMoreRef = React.useRef(onLoadMore)
  onLoadMoreRef.current = onLoadMore

  // Debounced server query. Fires only after the query actually changes —
  // never on mount (the parent fetches page one itself).
  const lastQueryRef = React.useRef("")
  React.useEffect(() => {
    if (!isAsync || search === lastQueryRef.current) return
    const timer = window.setTimeout(() => {
      lastQueryRef.current = search
      onSearchChangeRef.current?.(search)
    }, searchDebounceMs)
    return () => window.clearTimeout(timer)
  }, [search, searchDebounceMs, isAsync])

  const requestedRef = React.useRef(false)
  const requestMore = React.useCallback(() => {
    if (requestedRef.current || !hasMore || loading) return
    const list = listRef.current
    if (!list) return
    const distance = list.scrollHeight - list.scrollTop - list.clientHeight
    const notScrollable = list.scrollHeight <= list.clientHeight
    if (distance > LOAD_MORE_THRESHOLD && !notScrollable) return
    requestedRef.current = true
    onLoadMoreRef.current?.()
  }, [hasMore, loading])

  // Re-arm after each completed load and fill short pages automatically —
  // a page too small to scroll would otherwise never trigger onLoadMore.
  // The parent ends the loop by setting hasMore to false.
  React.useEffect(() => {
    if (loading) return
    requestedRef.current = false
    requestMore()
  }, [open, options, loading, requestMore])

  const pick = (option?: SearchableDropdownOption) => {
    if (!option || option.disabled) return
    onValueChange?.(option.value)
    setPickedOption(option)
    if (!isControlled) setInternal(option.value)
    setOpen(false)
  }

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false)
      return
    }
    if (enabled.length === 0) return
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive((i) => (i + 1) % enabled.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((i) => (i - 1 + enabled.length) % enabled.length)
    } else if (event.key === "Home") {
      event.preventDefault()
      setActive(0)
    } else if (event.key === "End") {
      event.preventDefault()
      setActive(enabled.length - 1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      pick(enabled[active])
    }
  }

  const activeOption = enabled[active]

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange} {...props}>
      <PopoverPrimitive.Trigger
        data-slot="searchable-dropdown-trigger"
        data-testid={testId}
        disabled={disabled}
        className={cn(
          "flex h-11 w-full cursor-pointer items-center gap-2 rounded-lg border border-line bg-field px-4 font-body text-sm leading-[18px] whitespace-nowrap text-foreground outline-hidden select-none transition-[color,border-color,box-shadow] duration-150",
          "not-data-[state=open]:hover:border-line-strong",
          "focus-visible:border-[1.5px] focus-visible:border-primary data-[state=open]:border-[1.5px] data-[state=open]:border-primary",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-line disabled:bg-background dark:disabled:bg-muted disabled:text-muted-foreground/60 dark:disabled:text-muted-foreground",
          className
        )}
      >
        {leadingIcon}
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            selectedOption ? "font-semibold" : "font-normal text-muted-foreground"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDownIcon
          strokeWidth={1.75}
          className="pointer-events-none size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="searchable-dropdown-content"
          align="start"
          sideOffset={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          className={cn(
            selectPanelClasses,
            "min-w-(--radix-popover-trigger-width) max-h-(--radix-popover-content-available-height)",
            // Frame padding stays fixed; only the rows scroll.
            "overflow-hidden p-2",
            contentClassName
          )}
        >
          <div
            data-slot="searchable-dropdown-search"
            className="flex h-8.5 shrink-0 items-center gap-2 rounded-md border border-line px-2.5"
          >
            <SearchIcon
              strokeWidth={1.5}
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-controls={listId}
              aria-activedescendant={
                activeOption ? `${listId}-opt-${enabled.indexOf(activeOption)}` : undefined
              }
              autoComplete="off"
              spellCheck={false}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                listRef.current?.scrollTo(0, 0)
              }}
              onKeyDown={onInputKeyDown}
              placeholder={searchPlaceholder}
              className="h-full w-full min-w-0 flex-1 cursor-text bg-transparent font-body text-[13px] leading-4 text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <div
            role="listbox"
            id={listId}
            ref={listRef}
            onScroll={requestMore}
            className="mt-1.5 flex max-h-[calc(var(--radix-popover-content-available-height)-56px)] flex-col overflow-y-auto"
          >
            {filtered.map((option) => {
              const checked = option.value === selectedValue
              const isActive = enabled[active] === option
              return (
                <div
                  key={option.value}
                  role="option"
                  id={`${listId}-opt-${enabled.indexOf(option)}`}
                  aria-selected={checked}
                  aria-disabled={option.disabled || undefined}
                  data-active={isActive || undefined}
                  data-disabled={option.disabled || undefined}
                  onClick={() => pick(option)}
                  className={cn(
                    selectRowClasses,
                    "cursor-pointer aria-selected:bg-accent-soft"
                  )}
                >
                  <span className="truncate">{option.label}</span>
                </div>
              )
            })}
            {filtered.length === 0 && !loading ? (
              <div className="px-2.5 py-3 font-body text-xs leading-4 text-muted-foreground">
                No matches
              </div>
            ) : null}
            {loading ? (
              <div
                data-slot="searchable-dropdown-loading"
                className="flex h-10 shrink-0 items-center justify-center rounded-sm px-2.5 text-muted-foreground"
              >
                <DashRing className="size-4" />
              </div>
            ) : null}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { SearchableDropdown }
