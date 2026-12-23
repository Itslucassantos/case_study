"use client";

import { useId, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/components/ui/cn";
import { ButtonLabel } from "@/components/ui/spinner";

export const inputClass =
  "border-line bg-bg hover:border-subtle focus-visible:border-fg focus-visible:ring-fg w-full rounded-lg border px-3.5 py-2.5 text-sm transition-colors outline-none focus-visible:ring-1";

export const labelClass = "text-muted mb-2 block font-mono text-xs tracking-widest uppercase";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-muted mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <input
          id={id}
          type={type}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <Field label={label}>
      {(id) => (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
}

/** A textarea with a live markdown preview, so no rich-text editor is needed. */
export function MarkdownField({
  label,
  value,
  onChange,
  writeLabel,
  previewLabel,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  writeLabel: string;
  previewLabel: string;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className={cn(labelClass, "mb-0")}>{label}</span>
        <div className="border-line flex rounded-full border p-0.5 text-xs">
          {[
            [false, writeLabel],
            [true, previewLabel],
          ].map(([isPreview, text]) => (
            <button
              key={String(text)}
              type="button"
              aria-pressed={preview === isPreview}
              onClick={() => setPreview(isPreview as boolean)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 transition-colors",
                preview === isPreview ? "bg-invert text-invert-fg" : "text-muted hover:text-fg",
              )}
            >
              {String(text)}
            </button>
          ))}
        </div>
      </div>
      {preview ? (
        <div className="markdown border-line bg-bg min-h-44 rounded-lg border p-3.5">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
        </div>
      ) : (
        <textarea
          aria-label={label}
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, "font-mono")}
        />
      )}
    </div>
  );
}

export function SmallButton({
  children,
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
      className={cn(
        "border-line hover:bg-invert hover:text-invert-fg relative cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-widest uppercase transition-colors disabled:opacity-50",
        props.className,
      )}
    >
      <ButtonLabel loading={loading}>{children}</ButtonLabel>
    </button>
  );
}

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="border-line bg-bg hover:border-subtle flex cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm transition-colors">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="bg-line checked:bg-invert before:bg-muted checked:before:bg-bg relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:transition-transform checked:before:translate-x-5"
      />
    </label>
  );
}
