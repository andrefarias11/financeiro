"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ListOrdered,
  Plus,
  Sparkles,
  Shapes,
} from "lucide-react";
import { useFinance } from "@/context/finance-context";
import { cn } from "@/lib/utils";

const LEFT_TABS = [
  { href: "/", label: "Início", icon: Home },
  { href: "/extrato", label: "Extrato", icon: ListOrdered },
] as const;

const RIGHT_TABS = [
  { href: "/consultor", label: "Consultor", icon: Sparkles },
  { href: "/categorias", label: "Categorias", icon: Shapes },
] as const;

export function BottomTabBar() {
  const pathname = usePathname();
  const { openTransactionDrawer } = useFinance();

  const renderTab = (href: string, label: string, Icon: typeof Home) => {
    const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors active:scale-95",
          isActive
            ? "text-accent"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Icon
          className="h-[21px] w-[21px]"
          strokeWidth={isActive ? 2.4 : 1.9}
        />
        <span
          className={cn(
            "text-[10.5px] leading-tight tracking-tight",
            isActive ? "font-semibold" : "font-medium"
          )}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="glass-bar fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] border-t safe-bottom"
    >
      <div className="flex items-end justify-between px-2 pt-1.5">
        {LEFT_TABS.map((t) => renderTab(t.href, t.label, t.icon))}

        <div className="flex shrink-0 flex-col items-center justify-center px-1">
          <button
            type="button"
            id="btn-new-transaction"
            onClick={() => openTransactionDrawer({ defaultType: "expense" })}
            aria-label="Novo lançamento"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-[0_10px_28px_-6px_rgba(16,185,129,0.55)] ring-4 ring-background transition-transform duration-150 hover:brightness-110 active:scale-92 cursor-pointer"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
          <span className="mt-1 text-[10px] font-medium text-muted-foreground">
            Novo
          </span>
        </div>

        {RIGHT_TABS.map((t) => renderTab(t.href, t.label, t.icon))}
      </div>
    </nav>
  );
}
