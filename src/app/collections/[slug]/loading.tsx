export default function CollectionLoading() {
  return (
    <div className="flex min-h-full flex-1 flex-col overflow-x-hidden bg-bg-base">
      <div className="border-b border-border-subtle px-4 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3">
          <div className="image-shimmer h-4 w-40 rounded-sm" />
          <div className="flex gap-6">
            <div className="image-shimmer h-3 w-20 rounded-sm" />
            <div className="image-shimmer h-3 w-10 rounded-sm" />
          </div>
        </div>
      </div>
      <div className="relative min-h-[70svh] overflow-hidden bg-bg-surface">
        <div className="image-shimmer absolute inset-0" />
        <div className="relative z-10 flex min-h-[70svh] flex-col items-center justify-center px-4">
          <div className="image-shimmer h-8 w-48 rounded-sm sm:w-64" />
          <div className="image-shimmer mt-4 h-4 w-56 max-w-full rounded-sm" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-2 px-4 py-8 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="image-shimmer h-36 rounded-sm sm:h-40 md:h-44"
          />
        ))}
      </div>
    </div>
  );
}
