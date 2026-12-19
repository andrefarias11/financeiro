"use client";

import { useRef, useState } from "react";
import { Download, RotateCcw, Upload, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "@/context/finance-context";

export function BackupActions() {
  const { exportBackupJson, importBackupJson, resetDemoData, storageKind } =
    useFinance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await importBackupJson(file);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
        <HardDrive className="h-4 w-4 shrink-0 text-accent" />
        <span>
          Dados salvos localmente neste dispositivo (
          <strong className="font-medium text-foreground">
            {storageKind === "indexeddb" ? "IndexedDB" : "LocalStorage"}
          </strong>
          ), com suporte offline.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => void exportBackupJson()}
        >
          <Download className="h-4 w-4" />
          Exportar JSON
        </Button>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          Importar JSON
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {!confirmReset ? (
        <Button
          type="button"
          variant="outline"
          className="w-full text-muted-foreground"
          onClick={() => setConfirmReset(true)}
        >
          <RotateCcw className="h-4 w-4" />
          Restaurar dados de exemplo
        </Button>
      ) : (
        <div className="flex flex-col gap-2 rounded-2xl border border-warning/30 bg-warning-soft p-3">
          <p className="text-xs font-medium text-warning">
            Substituir os dados atuais pelo conjunto inicial de demonstração?
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => setConfirmReset(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="flex-1"
              onClick={async () => {
                await resetDemoData();
                setConfirmReset(false);
              }}
            >
              Confirmar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
