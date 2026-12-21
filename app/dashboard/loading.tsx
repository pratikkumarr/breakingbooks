export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading your dashboard" className="w-full">
      <div className="h-72 bg-brand-deep" />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-32 rounded-3xl bg-sand" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-72 rounded-3xl bg-sand" />)}</div>
      </div>
    </div>
  );
}
