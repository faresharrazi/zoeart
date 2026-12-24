import { useId, useState } from "react";
import { Input } from "@/components/ui/input";

/** Scrollable list of checkboxes with a filter once the list gets long. */
const ChecklistField = ({
  label,
  options,
  selected,
  onChange,
  emptyText,
}: {
  label: string;
  options: { id: string; label: string; detail?: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  emptyText: string;
}) => {
  const id = useId();
  const [filter, setFilter] = useState("");
  const visible = options.filter((option) =>
    option.label.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <fieldset className="space-y-2">
      <legend className="flex w-full items-center justify-between gap-3 text-sm font-medium text-ink">
        {label}
        <span className="text-xs font-normal text-mist">
          {selected.length} selected
        </span>
      </legend>
      <div className="overflow-hidden rounded-lg border">
        {options.length > 8 && (
          <div className="border-b p-2">
            <Input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Filter ${label.toLowerCase()}`}
              aria-label={`Filter ${label.toLowerCase()}`}
              className="h-8 border-0 bg-secondary shadow-none focus-visible:ring-1"
            />
          </div>
        )}
        {options.length === 0 ? (
          <p className="px-3 py-4 text-sm text-mist">{emptyText}</p>
        ) : (
          <ul className="max-h-56 overflow-y-auto py-1">
            {visible.map((option) => {
              const inputId = `${id}-${option.id}`;
              const checked = selected.includes(option.id);
              return (
                <li key={option.id}>
                  <label
                    htmlFor={inputId}
                    className="flex cursor-pointer items-center gap-3 px-3 py-1.5 text-sm hover:bg-secondary"
                  >
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onChange(
                          e.target.checked
                            ? [...selected, option.id]
                            : selected.filter((s) => s !== option.id)
                        )
                      }
                      className="size-4 shrink-0 accent-[hsl(var(--ink))]"
                    />
                    <span className="min-w-0 flex-1 truncate text-ink">
                      {option.label}
                    </span>
                    {option.detail && (
                      <span className="shrink-0 truncate text-xs text-mist">
                        {option.detail}
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="px-3 py-3 text-sm text-mist">No matches.</li>
            )}
          </ul>
        )}
      </div>
    </fieldset>
  );
};

export default ChecklistField;
