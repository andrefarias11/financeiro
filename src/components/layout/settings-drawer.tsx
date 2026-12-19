"use client";

import { Moon, Sun, Eye, EyeOff, X } from "lucide-react";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Separator } from "@/components/ui/separator";
import { BackupActions } from "@/components/shared/backup-actions";
import { useFinance } from "@/context/finance-context";
import { useTheme } from "@/context/theme-context";

export function SettingsDrawer() {
  const { settingsOpen, setSettingsOpen, privacyMode, togglePrivacyMode } =
    useFinance();
  const { theme, toggleTheme } = useTheme();

  return (
    <Drawer open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DrawerContent>
        <DrawerHeader>
          <div className="min-w-0">
            <DrawerTitle>Ajustes & Backup</DrawerTitle>
            <DrawerDescription>
              Aparência, privacidade e portabilidade dos seus dados
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Fechar ajustes"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <DrawerBody className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Experiência
            </p>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-[52px] items-center justify-between rounded-2xl border border-border bg-card-elevated px-4 transition-colors active:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                {theme === "dark" ? (
                  <Moon className="h-4 w-4 text-accent" />
                ) : (
                  <Sun className="h-4 w-4 text-warning" />
                )}
                Tema do aplicativo
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                {theme === "dark" ? "Escuro" : "Claro"}
              </span>
            </button>

            <button
              type="button"
              onClick={togglePrivacyMode}
              className="flex min-h-[52px] items-center justify-between rounded-2xl border border-border bg-card-elevated px-4 transition-colors active:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                {privacyMode ? (
                  <EyeOff className="h-4 w-4 text-warning" />
                ) : (
                  <Eye className="h-4 w-4 text-accent" />
                )}
                Modo Privacidade
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                {privacyMode ? "Oculto" : "Visível"}
              </span>
            </button>
          </div>

          <Separator />

          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Backup & Dados Locais
            </p>
            <BackupActions />
          </div>

          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Pulso PWA v1 · Arquitetura offline-first pronta para sincronização em nuvem (Supabase/PostgreSQL).
          </p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
