import { Spinner } from "@/components/ui/Spinner";

export default function CollectionLoading() {
  return (
    <div className="flex min-h-full flex-1 flex-col overflow-x-hidden bg-bg-base">
      <div className="border-b border-border-subtle px-4 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3">
          <div className="gallery-shimmer h-4 w-40 rounded-sm" />
          <div className="flex gap-6">
            <div className="gallery-shimmer h-3 w-20 rounded-sm" />
            <div className="gallery-shimmer h-3 w-10 rounded-sm" />
          </div>
        </div>
      </div>
      <div className="relative flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4">
        <div className="gallery-shimmer h-4 w-36 rounded-sm" />
        <div className="gallery-shimmer mt-4 h-8 w-48 rounded-sm sm:w-64" />
        <div className="gallery-shimmer mt-4 h-4 w-56 max-w-full rounded-sm" />
        <div className="mt-8">
          <Spinner label="Loading collection" />
        </div>
      </div>
      <div className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-2 justify-items-center gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="gallery-shimmer h-40 w-full rounded-sm sm:h-44 md:h-48"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
