import { Loader2 } from "lucide-react";

interface PageLoaderProps {
  message?: string;
}

export function PageLoader({ message = "Loading..." }: PageLoaderProps) {
  return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="w-9 h-9 text-primary animate-spin select-none" />
        <p className="text-body-sm text-on-surface-variant font-medium">
          {message}
        </p>
      </div>
    </div>
  );
}
