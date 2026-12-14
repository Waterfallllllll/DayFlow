export function SkeletonRows({ count }: { count: number }) {
  return (
    <div className="mt-4 flex flex-col" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="border-b border-border py-3">
          <div className="h-5 w-2/3 rounded-sm bg-surface-active" />
        </div>
      ))}
    </div>
  );
}
