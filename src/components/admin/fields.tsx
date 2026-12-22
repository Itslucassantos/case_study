"use client";

import { useId, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/components/ui/cn";

export const inputClass =
  "border-line bg-band hover:border-subtle focus-visible:border-fg focus-visible:ring-fg w-full rounded-md border px-3 py-2.5 text-sm transition-colors outline-none focus-visible:ring-1";

export const labelClass = "text-muted mb-1 block font-mono text-xs tracking-widest uppercase";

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
      <div className="mb-1 flex items-center justify-between">
        <span className={cn(labelClass, "mb-0")}>{label}</span>
        <div className="flex gap-3 text-xs">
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
                "cursor-pointer border-b pb-0.5",
                preview === isPreview ? "border-fg" : "text-muted border-transparent",
              )}
            >
              {String(text)}
            </button>
          ))}
        </div>
      </div>
      {preview ? (
        <div className="markdown border-line min-h-32 rounded-md border p-3">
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

export function SmallButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "border-line hover:bg-invert hover:text-invert-fg cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-widest uppercase transition-colors disabled:opacity-50",
        props.className,
      )}
    >
      {children}
    </button>
  );
}
