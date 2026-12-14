"use client";

import React, { useState } from "react";
import { X, Server, CheckCircle2, AlertTriangle } from "lucide-react";
import { ApiEndpointsConfig, DEFAULT_API_CONFIG } from "@/lib/rtc-engine";

interface ApiConfigModalProps {
  open: boolean;
  onClose: () => void;
  config: ApiEndpointsConfig;
  onSave: (cfg: ApiEndpointsConfig) => void;
}

export function ApiConfigModal({
  open,
  onClose,
  config,
  onSave,
}: ApiConfigModalProps) {
  const [draft, setDraft] = useState<ApiEndpointsConfig>(config);
  const [testResult, setTestResult] = useState<string | null>(null);

  if (!open) return null;

  const handleReset = () => {
    setDraft(DEFAULT_API_CONFIG);
    setTestResult(null);
  };

  const handleTest = async () => {
    setTestResult("Testando comunicação com o proxy...");
    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "x-target-url": `${draft.regimeRegularUrl}/regime-geral`,
          "x-target-content-type": "application/json",
        },
        body: JSON.stringify({}),
      });
      if (res.status === 502) {
        setTestResult(
          "Serviço offline localmente (502). Use o Motor Local ou inicie o backend Java/Go da Receita Federal."
        );
      } else {
        setTestResult(`Endpoint respondeu com HTTP ${res.status}.`);
      }
    } catch {
      setTestResult("Falha ao acionar /api/proxy.");
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="surface-panel w-full max-w-xl p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[rgba(183,200,190,0.12)] pb-4">
          <div>
            <span className="font-terminal text-[11px] uppercase tracking-wider text-striver-green">
              &gt;_ INTEGRAÇÃO MICROSSERVIÇOS RECEITA FEDERAL
            </span>
            <h3 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
              Configuração de Motor &amp; APIs
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-fog hover:bg-slate hover:text-chalk"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-[12px] font-terminal uppercase text-fog">
              Modo de Operação
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, mode: "local" })}
                className={`rounded-[6px] border p-3 text-left transition ${
                  draft.mode === "local"
                    ? "border-striver-green bg-slate/70 text-chalk"
                    : "border-[rgba(183,200,190,0.16)] bg-graphite text-pearl hover:border-[rgba(183,200,190,0.32)]"
                }`}
              >
                <div className="flex items-center gap-2 font-medium text-[14px]">
                  <CheckCircle2 className="h-4 w-4 text-striver-green" />
                  <span>Motor Local (LC 214/2025)</span>
                </div>
                <p className="mt-1 text-[12px] text-fog">
                  Cálculo instantâneo em TypeScript, geração de XML IBSCBS e DANFSe sem backend.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDraft({ ...draft, mode: "official" })}
                className={`rounded-[6px] border p-3 text-left transition ${
                  draft.mode === "official"
                    ? "border-striver-green bg-slate/70 text-chalk"
                    : "border-[rgba(183,200,190,0.16)] bg-graphite text-pearl hover:border-[rgba(183,200,190,0.32)]"
                }`}
              >
                <div className="flex items-center gap-2 font-medium text-[14px]">
                  <Server className="h-4 w-4 text-striver-green" />
                  <span>APIs Oficiais (Java / Go)</span>
                </div>
                <p className="mt-1 text-[12px] text-fog">
                  Envia requisições via proxy para as APIs clonadas da ReceitaFederal.
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-terminal text-[11px] text-fog">
                1. calculadora-rtc-regime-regular (Spring Boot · Padrão :8080)
              </label>
              <input
                type="text"
                className="striver-input font-terminal text-[12px]"
                value={draft.regimeRegularUrl}
                onChange={(e) =>
                  setDraft({ ...draft, regimeRegularUrl: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1 block font-terminal text-[11px] text-fog">
                2. calculadora-rtc-simples-nacional (Spring Boot · Padrão :8082)
              </label>
              <input
                type="text"
                className="striver-input font-terminal text-[12px]"
                value={draft.simplesNacionalUrl}
                onChange={(e) =>
                  setDraft({ ...draft, simplesNacionalUrl: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1 block font-terminal text-[11px] text-fog">
                3. calculadora-rtc-gerador-danfse (Go · Padrão :8081/api/danfse)
              </label>
              <input
                type="text"
                className="striver-input font-terminal text-[12px]"
                value={draft.danfseUrl}
                onChange={(e) => setDraft({ ...draft, danfseUrl: e.target.value })}
              />
            </div>
          </div>

          {testResult && (
            <div className="flex items-start gap-2 rounded-[4px] border border-[rgba(183,200,190,0.2)] bg-void p-3 text-[12px] text-pearl">
              <AlertTriangle className="h-4 w-4 shrink-0 text-striver-green mt-0.5" />
              <span className="font-terminal">{testResult}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(183,200,190,0.12)] pt-4">
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleTest} className="btn-ghost-pearl text-[12px] py-1.5 px-3">
              Testar :8080
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-[12px] text-fog hover:text-chalk px-2 py-1"
            >
              Restaurar padrão
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="btn-pill-chalk"
          >
            <span>Salvar configuração</span>
            <span className="btn-circle">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
