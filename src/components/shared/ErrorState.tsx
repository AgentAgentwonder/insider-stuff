import { AlertTriangle } from "lucide-react";
interface Props { message: string; onRetry?: () => void; }
export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-[color:var(--danger)]/40 rounded-lg bg-[color:var(--danger)]/5">
      <AlertTriangle className="w-5 h-5 text-[color:var(--danger)] mb-2" />
      <p className="text-xs text-foreground font-mono">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-3 text-xs text-accent hover:underline font-mono">
          Retry
        </button>
      )}
    </div>
  );
}