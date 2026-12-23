"use client";

import { useId, type RefObject } from "react";
import { Button } from "./button";

type ConfirmDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  loading?: boolean;
  onConfirm: () => void;
};

/**
 * A modal question before an action that cannot be undone. Open it with `ref.current.showModal()`.
 * The native dialog traps the focus and closes on Escape; a click on the backdrop closes it too.
 * While `loading`, it stays open.
 */
export function ConfirmDialog({
  ref,
  title,
  description,
  confirmLabel,
  cancelLabel,
  loading,
  onConfirm,
}: ConfirmDialogProps) {
  const id = useId();
  const close = () => {
    if (!loading) ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => loading && event.preventDefault()}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="border-line text-fg m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border bg-[#0d0d0d] p-0 shadow-2xl transition-[opacity,scale] duration-200 backdrop:bg-black/70 backdrop:backdrop-blur-sm starting:open:scale-95 starting:open:opacity-0"
    >
      {/* The padding is on this wrapper, so only a click outside it counts as the backdrop. */}
      <div className="p-6">
        <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        <p id={`${id}-description`} className="text-muted mt-2 text-sm leading-relaxed break-words">
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            autoFocus
            disabled={loading}
            onClick={close}
            className="border-line! px-5! py-2! text-xs"
          >
            {cancelLabel}
          </Button>
          <Button loading={loading} onClick={onConfirm} className="rounded-full! px-5! py-2!">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
