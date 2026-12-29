import { CheckCircle } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed top-20 right-6 z-50 bg-primary text-white px-6 py-3 rounded-full shadow-lg font-sans text-[14px] font-semibold flex items-center gap-2 animate-bounce">
      <CheckCircle className="w-5 h-5" />
      {message}
    </div>
  );
}
