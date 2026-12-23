/**
 * Swaps a button label for a spinning circle while a request runs. The label stays in place,
 * only transparent, so the button keeps its width and its accessible name.
 */
export function ButtonLabel({
  loading,
  children,
}: {
  loading?: boolean;
  children: React.ReactNode;
}) {
  if (!loading) return children;
  return (
    <>
      <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      </span>
    </>
  );
}
