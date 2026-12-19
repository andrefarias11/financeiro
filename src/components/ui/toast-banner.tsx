"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastState {
  message: string;
  tone: "success" | "error" | "info";
}

export function ToastBanner({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] mx-auto flex max-w-[430px] justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))]"
    >
      <div
        className={cn(
          "animate-fade-up flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium shadow-lg backdrop-blur-xl",
          toast.tone === "error"
            ? "border-expense/30 bg-card/95 text-expense"
            : "border-accent/30 bg-card/95 text-foreground"
        )}
      >
        {toast.tone === "error" ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-expense" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
