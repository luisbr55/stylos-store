export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true">
      <div className="h-9 w-48 rounded-xl bg-border" />
      <div className="h-10 rounded-xl bg-border" />
      <div className="h-64 rounded-xl bg-border" />
    </div>
  );
}