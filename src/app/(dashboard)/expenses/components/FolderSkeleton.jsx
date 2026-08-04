"use client";

export default function FolderSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col items-center gap-3 animate-pulse"
        >
          <div className="h-24 w-24 rounded-xl bg-zinc-200" />

          <div className="h-4 w-24 rounded bg-zinc-200" />

          <div className="h-3 w-16 rounded bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}
