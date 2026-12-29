import React from "react";
import { AlertCircle } from "lucide-react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  error?: string | null;
  notice?: string | null;
  children: React.ReactNode;
  onGoogleSignIn?: () => void;
  isSubmitting?: boolean;
}

export function AuthCard({
  title,
  subtitle,
  error,
  notice,
  children,
  onGoogleSignIn,
  isSubmitting = false,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-[420px] bg-surface-container-lowest border border-outline-variant rounded-[24px] p-stack-lg shadow-sm transition-all duration-300 transform translate-y-0 opacity-100">
      <div className="mb-stack-lg text-center md:text-left">
        <h2 className="font-sans font-medium text-[24px] leading-[32px] tracking-[-0.01em] text-on-surface mb-stack-xs">
          {title}
        </h2>
        <p className="font-sans text-[14px] leading-[20px] text-on-surface-variant">
          {subtitle}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-error-container border border-error/20 rounded-[12px] text-error font-sans text-[14px] leading-[20px] flex items-start gap-2 animate-fadeIn">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="mb-6 p-4 bg-semantic-up/10 rounded-[12px] text-on-surface font-sans text-[14px] leading-[20px]"
        >
          {notice}
        </p>
      )}

      {children}

      {onGoogleSignIn && (
        <div className="mt-stack-md pt-stack-md border-t border-outline-variant flex flex-col gap-3">
          <button
            className="w-full h-[44px] border border-outline-variant bg-surface-container-lowest text-on-surface font-sans font-medium text-[14px] leading-[20px] rounded-full flex items-center justify-center gap-3 hover:bg-surface-container-low active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            onClick={onGoogleSignIn}
            disabled={isSubmitting}
            type="button"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>
        </div>
      )}
    </div>
  );
}
