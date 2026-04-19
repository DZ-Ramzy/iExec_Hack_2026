type Props = {
  className?: string;
};

export function Skeleton({ className = "" }: Props) {
  return (
    <div className={`animate-pulse rounded bg-gray-700/50 ${className}`} />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-5 animate-pulse space-y-3">
      <div className="h-3 w-24 rounded bg-gray-700" />
      <div className="h-6 w-40 rounded bg-gray-700" />
      <div className="h-3 w-32 rounded bg-gray-700" />
    </div>
  );
}
