import type { ReactNode } from "react";
interface Props { title: string; description?: string; icon?: ReactNode; action?: ReactNode; }
export function EmptyState({ title, description, icon, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 border border-dashed border-border rounded-lg bg-surface/40">
      {icon && <div className="mb-3 text-muted-foreground">{icon}</div>}
      <h3 className="text-sm font-semibold text-foreground font-mono uppercase tracking-wider">{title}</h3>
      {description && <p className="text-xs text-muted-foreground mt-2 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}