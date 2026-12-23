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
      <div className="relative flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4">
        <div className="image-shimmer h-4 w-36 rounded-sm" />
        <div className="image-shimmer mt-4 h-8 w-48 rounded-sm sm:w-64" />
        <div className="image-shimmer mt-4 h-4 w-56 max-w-full rounded-sm" />
      </div>
    </div>
  );
}
