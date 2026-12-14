"use client";

import React, { useMemo, useState } from "react";
import {
  AnexoSimples,
  ApiEndpointsConfig,
  SimplesNacionalInput,
  calcularSimplesNacional,
  formatBRL,
  getAnexosSimples,
} from "@/lib/rtc-engine";
import { Send, Copy, Check } from "lucide-react";

interface SimplesNacionalTabProps {
  apiConfig: ApiEndpointsConfig;
}

export function SimplesNacionalTab({ apiConfig }: SimplesNacionalTabProps) {
  const anexos = useMemo(() => getAnexosSimples(), []);
  const [input, setInput] = useState<SimplesNacionalInput>({
    anexo: "III",
    rbt12: 720000,
    valorOperacao: 12000,
    modalidade: "das_integrado",
    cClassTrib: "000001",
  });

  const [copied, setCopied] = useState(false);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const result = useMemo(() => calcularSimplesNacional(input), [input]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      JSON.stringify(result.jsonPayload, null, 2)
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSendApi = async () => {
    setLoading(true);
    setApiResponse(null);
    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "x-target-url": `${apiConfig.simplesNacionalUrl}/calculadora/observabilidade/simples-nacional`,
          "x-target-content-type": "application/json",
        },
        body: JSON.stringify(result.jsonPayload),
      });
      const text = await res.text();
      setApiResponse(`HTTP ${res.status}: ${text}`);
    } catch {
      setApiResponse("Erro ao conectar ao proxy.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="surface-card p-5 sm:p-7 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-[rgba(183,200,190,0.12)] pb-4">
          <div>
            <span className="font-terminal text-[11px] text-striver-green">
              &gt;_ 02 · CALCULADORA RTC SIMPLES NACIONAL
            </span>
            <h2 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
              Enquadramento &amp; Apuração
            </h2>
          </div>
          <span className="rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-void px-2.5 py-1 font-terminal text-[11px] text-fog">
            :8082 /simples-nacional
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Anexo do Simples Nacional
            </label>
            <select
              className="striver-input"
              value={input.anexo}
              onChange={(e) =>
                setInput({ ...input, anexo: e.target.value as AnexoSimples })
              }
            >
              {anexos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] text-fog">
                RBT12 — Receita Bruta 12 meses (R$)
              </label>
              <input
                type="number"
                step="1000"
                className="striver-input font-terminal"
                value={input.rbt12}
                onChange={(e) =>
                  setInput({ ...input, rbt12: parseFloat(e.target.value) || 0 })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] text-fog">
                Valor da Operação (R$)
              </label>
              <input
                type="number"
                step="100"
                className="striver-input font-terminal"
                value={input.valorOperacao}
                onChange={(e) =>
                  setInput({
                    ...input,
                    valorOperacao: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-terminal text-[11px] uppercase text-fog">
              Modalidade de Recolhimento CBS / IBS (LC 214/2025)
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setInput({ ...input, modalidade: "das_integrado" })
                }
                className={`rounded-[6px] border p-3 text-left transition ${
                  input.modalidade === "das_integrado"
                    ? "border-striver-green bg-slate/70 text-chalk"
                    : "border-[rgba(183,200,190,0.16)] bg-void text-pearl"
                }`}
              >
                <div className="font-medium text-[13px]">
                  Por dentro do DAS (Padrão)
                </div>
                <p className="mt-1 text-[11px] text-fog">
                  CBS/IBS embutidos na guia única; transfere crédito limitado ao
                  valor efetivo pago.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setInput({ ...input, modalidade: "hibrido_fora_das" })
                }
                className={`rounded-[6px] border p-3 text-left transition ${
                  input.modalidade === "hibrido_fora_das"
                    ? "border-striver-green bg-slate/70 text-chalk"
                    : "border-[rgba(183,200,190,0.16)] bg-void text-pearl"
                }`}
              >
                <div className="font-medium text-[13px]">
                  Híbrido / Por fora do DAS
                </div>
                <p className="mt-1 text-[11px] text-fog">
                  Recolhe CBS/IBS integral pelo regime regular para transferir
                  100% de crédito B2B.
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="surface-card flex flex-col justify-between p-5 sm:p-7 lg:col-span-6">
        <div>
          <div className="flex items-center justify-between border-b border-[rgba(183,200,190,0.12)] pb-4">
            <div>
              <span className="font-terminal text-[11px] text-striver-green">
                &gt;_ APURAÇÃO SIMPLES NACIONAL
              </span>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
                Faixa {result.faixaIndice} · {result.aliquotaEfetivaDas.toFixed(2)}% efetiva
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-ghost-pearl py-1 px-2.5 text-[11px]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-striver-green" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copiado" : "JSON"}</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[6px] border border-[rgba(183,200,190,0.16)] bg-void p-4">
              <span className="font-terminal text-[11px] text-fog">
                TOTAL A RECOLHER (DAS / RTC)
              </span>
              <div className="mt-1 font-terminal text-[22px] font-semibold text-chalk">
                {formatBRL(result.valorDasTotal)}
              </div>
            </div>
            <div className="rounded-[6px] border border-striver-green/40 bg-striver-deep/40 p-4">
              <span className="font-terminal text-[11px] text-striver-green">
                CRÉDITO TRANSFERÍVEL B2B
              </span>
              <div className="mt-1 font-terminal text-[22px] font-semibold text-striver-green">
                {formatBRL(result.creditoTransferivel)}
              </div>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[rgba(183,200,190,0.1)] rounded-[6px] border border-[rgba(183,200,190,0.14)] bg-void px-4">
            <div className="flex items-center justify-between py-3 text-[14px]">
              <span className="text-pearl">Alíquota Nominal da Faixa</span>
              <span className="font-terminal text-chalk">
                {result.aliquotaNominal.toFixed(2)}%
              </span>
            </div>
            <div className="flex items-center justify-between py-3 text-[14px]">
              <span className="text-pearl">Parcela CBS Estimada</span>
              <span className="font-terminal text-chalk">
                {formatBRL(result.parcelaCbsEstimada)}
              </span>
            </div>
            <div className="flex items-center justify-between py-3 text-[14px]">
              <span className="text-pearl">Parcela IBS Estimada</span>
              <span className="font-terminal text-chalk">
                {formatBRL(result.parcelaIbsEstimada)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-[rgba(183,200,190,0.12)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-terminal text-[11px] text-fog">
              POST {apiConfig.simplesNacionalUrl}/calculadora/observabilidade/simples-nacional
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={handleSendApi}
              className="btn-ghost-pearl text-[12px] py-1.5 px-3"
            >
              <Send className="h-3.5 w-3.5 text-striver-green" />
              <span>{loading ? "Enviando..." : "Testar na API :8082"}</span>
            </button>
          </div>
          {apiResponse && (
            <pre className="mt-3 max-h-28 overflow-auto rounded-[4px] border border-[rgba(183,200,190,0.16)] bg-void p-3 font-terminal text-[11px] text-pearl">
              {apiResponse}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
