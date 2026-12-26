export default function Loading() {
  return (
    <div className="grid min-h-[40vh] place-items-center px-4" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-line border-t-emerald" aria-label="Loading" />
    </div>
  );
}
