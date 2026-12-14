import type { ReactNode } from "react";

export function EmptyState({
  message,
  action,
}: {
  message: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 pt-4">
      <p className="text-body text-muted">{message}</p>
      {action}
    </div>
  );
}
