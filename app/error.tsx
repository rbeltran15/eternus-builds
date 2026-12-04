"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-lg border border-loss/40 bg-loss/10 p-6 text-center">
      <h2 className="text-lg font-semibold">Couldn&apos;t load stats</h2>
      <p className="mt-1 text-sm text-muted">The Deadlock API may be busy. Try again in a moment.</p>
      <button onClick={reset} className="mt-4 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-black">
        Try again
      </button>
    </div>
  );
}
