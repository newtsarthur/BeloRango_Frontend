export function SkeletonProductCard() {
  return (
    <article className="bg-white rounded-xl border border-surface overflow-hidden animate-pulse">
      <div className="w-full h-32 bg-surface" />
      <div className="p-3 space-y-3">
        <div className="h-4 bg-surface rounded w-3/4" />
        <div className="h-3 bg-surface rounded w-1/2" />
        <div className="h-3 bg-surface rounded w-5/6" />
        <div className="h-10 bg-surface rounded mt-2" />
      </div>
    </article>
  )
}