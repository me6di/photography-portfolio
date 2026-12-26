import { Spinner } from "@/components/ui/Spinner";

export default function Loading() {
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
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 py-10 sm:px-6">
        <div className="gallery-shimmer h-8 w-56 rounded-sm sm:w-72" />
        <div className="gallery-shimmer mt-4 h-4 w-64 max-w-full rounded-sm" />
        <div className="gallery-shimmer mt-12 h-8 w-40 rounded-sm" />
        <div className="relative mt-8 flex w-full flex-wrap justify-center gap-5">
          <div className="gallery-shimmer aspect-[4/5] w-full rounded-md md:w-[calc(50%-0.75rem)] md:max-w-xl" />
          <div className="gallery-shimmer aspect-[4/5] w-full rounded-md md:w-[calc(50%-0.75rem)] md:max-w-xl" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Spinner label="Loading collections" />
          </div>
        </div>
      </div>
    </div>
  );
}
