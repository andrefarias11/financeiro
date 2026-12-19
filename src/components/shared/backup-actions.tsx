"use client";

import { useRef, useState } from "react";
import { Download, Trash2, Upload, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "@/context/finance-context";

export function BackupActions() {
  const { exportBackupJson, importBackupJson, clearAllData, storageKind } =
    useFinance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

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

      {!confirmClear ? (
        <Button
          type="button"
          variant="destructiveSoft"
          className="w-full"
          onClick={() => setConfirmClear(true)}
        >
          <Trash2 className="h-4 w-4" />
          Zerar todos os dados
        </Button>
      ) : (
        <div className="flex flex-col gap-2 rounded-2xl border border-expense/30 bg-expense-soft p-3">
          <p className="text-xs font-medium text-expense">
            Apagar todos os lançamentos e limites mensais para começar do zero? As categorias padrão serão mantidas.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => setConfirmClear(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="flex-1"
              onClick={async () => {
                await clearAllData();
                setConfirmClear(false);
              }}
            >
              Zerar tudo
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
