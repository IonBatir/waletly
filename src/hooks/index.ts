import { useCallback, useContext, useEffect, useRef, useState } from "react";
import type { UIEvent } from "react";

import { AuthContext } from "@/lib/auth-context";

const SCROLL_HIDE_THRESHOLD = 10;
const SCROLL_TOP_OFFSET = 16;

export function useHideOnScroll(resetKey?: string) {
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  const [isVisible, setIsVisible] = useState(true);

  const lastScrollTopRef = useRef(0);
  const isHiddenRef = useRef(false);

  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setIsVisible(true);
  }

  useEffect(() => {
    lastScrollTopRef.current = 0;
    isHiddenRef.current = false;
  }, [resetKey]);

  const handleScroll = useCallback((event: UIEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const currentScrollTop = Math.max(0, Math.min(el.scrollTop, maxScroll));

    if (maxScroll <= 0 || currentScrollTop <= SCROLL_TOP_OFFSET) {
      if (isHiddenRef.current) {
        isHiddenRef.current = false;
        setIsVisible(true);
      }
      lastScrollTopRef.current = currentScrollTop;
      return;
    }

    const delta = currentScrollTop - lastScrollTopRef.current;

    if (delta > 0) {
      if (isHiddenRef.current) {
        lastScrollTopRef.current = currentScrollTop;
      } else if (delta >= SCROLL_HIDE_THRESHOLD) {
        isHiddenRef.current = true;
        setIsVisible(false);
        lastScrollTopRef.current = currentScrollTop;
      }
    } else if (delta < 0) {
      if (!isHiddenRef.current) {
        lastScrollTopRef.current = currentScrollTop;
      } else if (Math.abs(delta) >= SCROLL_HIDE_THRESHOLD) {
        isHiddenRef.current = false;
        setIsVisible(true);
        lastScrollTopRef.current = currentScrollTop;
      }
    }
  }, []);

  return { isVisible, handleScroll };
}

export function useToastMessage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  return { toastMessage, setToastMessage };
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
