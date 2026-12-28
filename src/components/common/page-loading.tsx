export function PageLoading({ label = "Loading page…" }: { label?: string }) {
  return (
    <div role="status" className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <p className="text-sm font-semibold text-brand-700">{label}</p>
      <div
        aria-hidden="true"
        className="h-40 rounded-2xl border border-brand-100 bg-brand-50 motion-safe:animate-pulse"
      />
    </div>
  );
}
