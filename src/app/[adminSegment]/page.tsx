export default function AdminGatePlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col items-center justify-center overflow-x-hidden px-4 py-8 sm:px-6">
      <p className="text-sm tracking-wide text-text-muted uppercase">
        Hidden admin gate
      </p>
      <h1 className="mt-3 text-center text-2xl font-medium tracking-tight text-accent-primary sm:text-3xl">
        Admin access confirmed
      </h1>
      <p className="mt-3 max-w-md text-center text-sm leading-normal text-text-secondary sm:text-base">
        The secret admin path is valid. The full admin dashboard will be built
        in a later phase.
      </p>
    </main>
  );
}
