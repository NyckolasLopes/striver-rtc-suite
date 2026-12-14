"use client";

import React, { useMemo, useState } from "react";
import {
  ApiEndpointsConfig,
  CST_OPTIONS,
  RegimeRegularInput,
  TRANSITION_PRESETS,
  UF_LIST,
  calcularRegimeRegular,
  formatBRL,
} from "@/lib/rtc-engine";
import { Copy, Check, Send, Code2, FileCode } from "lucide-react";

interface RegimeRegularTabProps {
  apiConfig: ApiEndpointsConfig;
}

export function RegimeRegularTab({ apiConfig }: RegimeRegularTabProps) {
  const [input, setInput] = useState<RegimeRegularInput>({
    tipoDocumento: "NFE",
    uf: "RS",
    municipio: "4314902",
    ncmOuNbs: "84713012",
    cst: "000",
    cClassTrib: "000001",
    valorOperacao: 10000,
    desconto: 0,
    frete: 250,
    seguro: 0,
    outrasDespesas: 0,
    tributosPorFora: 0,
    aliquotaCbs: 0.9,
    aliquotaIbsUf: 0.1,
    aliquotaIbsMun: 0.0,
    aliquotaIs: 0.0,
    redutorAliquotaPct: 0,
    cenarioTransicao: "2026",
  });

  const [outputTab, setOutputTab] = useState<"resumo" | "xml" | "json">("resumo");
  const [copied, setCopied] = useState(false);
  const [apiStatus, setApiStatus] = useState<string | null>(null);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [loadingApi, setLoadingApi] = useState(false);

  const result = useMemo(() => calcularRegimeRegular(input), [input]);

  const applyPreset = (preset: "2026" | "2027" | "2033") => {
    const p = TRANSITION_PRESETS[preset];
    setInput((prev) => ({
      ...prev,
      cenarioTransicao: preset,
      aliquotaCbs: p.cbs,
      aliquotaIbsUf: p.ibsUf,
      aliquotaIbsMun: p.ibsMun,
      aliquotaIs: p.is,
    }));
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSendToOfficialApi = async () => {
    setLoadingApi(true);
    setApiStatus(null);
    setApiResponse(null);
    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "x-target-url": `${apiConfig.regimeRegularUrl}/regime-geral`,
          "x-target-content-type": "application/json",
        },
        body: JSON.stringify(result.jsonPayload),
      });
      const text = await res.text();
      setApiStatus(`HTTP ${res.status}`);
      setApiResponse(text);
    } catch {
      setApiStatus("Erro de rede");
    } finally {
      setLoadingApi(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Form */}
      <div className="surface-card p-5 sm:p-7 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-[rgba(183,200,190,0.12)] pb-4">
          <div>
            <span className="font-terminal text-[11px] text-striver-green">
              &gt;_ 01 · CALCULADORA RTC REGIME REGULAR
            </span>
            <h2 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
              Parâmetros da Operação
            </h2>
          </div>
          <span className="rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-void px-2.5 py-1 font-terminal text-[11px] text-fog">
            POST /regime-geral
          </span>
        </div>

        {/* Transition presets */}
        <div className="mt-5">
          <label className="mb-2 block font-terminal text-[11px] uppercase text-fog">
            Cenário de Transição (LC 214/2025)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(["2026", "2027", "2033"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`rounded-[3px] border px-3 py-2 text-left text-[12px] transition ${
                  input.cenarioTransicao === key
                    ? "border-striver-green bg-slate text-chalk"
                    : "border-[rgba(183,200,190,0.16)] bg-void text-pearl hover:border-[rgba(183,200,190,0.35)]"
                }`}
              >
                <div className="font-terminal text-[11px] text-striver-green">
                  {key}
                </div>
                <div className="mt-0.5 truncate font-medium">
                  {TRANSITION_PRESETS[key].label.split("·")[1]?.trim()}
                </div>
              </button>
            ))}
          </div>
          {input.cenarioTransicao !== "custom" && (
            <p className="mt-2 text-[12px] text-fog">
              {TRANSITION_PRESETS[input.cenarioTransicao].note}
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] text-fog">Documento</label>
            <select
              className="striver-input"
              value={input.tipoDocumento}
              onChange={(e) =>
                setInput({
                  ...input,
                  tipoDocumento: e.target.value as "NFE" | "NFSE" | "NFCE",
                })
              }
            >
              <option value="NFE">NF-e (Modelo 55)</option>
              <option value="NFCE">NFC-e (Modelo 65)</option>
              <option value="NFSE">NFS-e (Serviço)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-fog">UF Destino</label>
            <select
              className="striver-input"
              value={input.uf}
              onChange={(e) => setInput({ ...input, uf: e.target.value })}
            >
              {UF_LIST.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Cód. IBGE Município
            </label>
            <input
              type="text"
              className="striver-input font-terminal"
              value={input.municipio}
              onChange={(e) => setInput({ ...input, municipio: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] text-fog">
              {input.tipoDocumento === "NFSE" ? "NBS" : "NCM"}
            </label>
            <input
              type="text"
              className="striver-input font-terminal"
              value={input.ncmOuNbs}
              onChange={(e) => setInput({ ...input, ncmOuNbs: e.target.value })}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[12px] text-fog">
              CST (IBS / CBS)
            </label>
            <select
              className="striver-input"
              value={input.cst}
              onChange={(e) => setInput({ ...input, cst: e.target.value })}
            >
              {CST_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] text-fog">cClassTrib</label>
            <input
              type="text"
              className="striver-input font-terminal"
              value={input.cClassTrib}
              onChange={(e) =>
                setInput({ ...input, cClassTrib: e.target.value })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Valor Operação (R$)
            </label>
            <input
              type="number"
              step="0.01"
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

          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Frete + Seguro (R$)
            </label>
            <input
              type="number"
              step="0.01"
              className="striver-input font-terminal"
              value={input.frete}
              onChange={(e) =>
                setInput({ ...input, frete: parseFloat(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Desconto (R$)
            </label>
            <input
              type="number"
              step="0.01"
              className="striver-input font-terminal"
              value={input.desconto}
              onChange={(e) =>
                setInput({ ...input, desconto: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Tributos por fora (R$)
            </label>
            <input
              type="number"
              step="0.01"
              className="striver-input font-terminal"
              value={input.tributosPorFora}
              onChange={(e) =>
                setInput({
                  ...input,
                  tributosPorFora: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-[12px] text-fog">
              Redutor Alíquota (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="1"
              className="striver-input font-terminal"
              value={input.redutorAliquotaPct}
              onChange={(e) =>
                setInput({
                  ...input,
                  redutorAliquotaPct: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
        </div>

        {/* Aliq */}
        <div className="mt-5 border-t border-[rgba(183,200,190,0.12)] pt-4">
          <span className="font-terminal text-[11px] uppercase text-fog">
            Alíquotas de Referência (%)
          </span>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-fog">CBS (%)</label>
              <input
                type="number"
                step="0.01"
                className="striver-input font-terminal"
                value={input.aliquotaCbs}
                onChange={(e) =>
                  setInput({
                    ...input,
                    cenarioTransicao: "custom",
                    aliquotaCbs: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-fog">
                IBS UF (%)
              </label>
              <input
                type="number"
                step="0.01"
                className="striver-input font-terminal"
                value={input.aliquotaIbsUf}
                onChange={(e) =>
                  setInput({
                    ...input,
                    cenarioTransicao: "custom",
                    aliquotaIbsUf: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-fog">
                IBS Mun (%)
              </label>
              <input
                type="number"
                step="0.01"
                className="striver-input font-terminal"
                value={input.aliquotaIbsMun}
                onChange={(e) =>
                  setInput({
                    ...input,
                    cenarioTransicao: "custom",
                    aliquotaIbsMun: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-fog">IS (%)</label>
              <input
                type="number"
                step="0.01"
                className="striver-input font-terminal"
                value={input.aliquotaIs}
                onChange={(e) =>
                  setInput({
                    ...input,
                    cenarioTransicao: "custom",
                    aliquotaIs: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Results */}
      <div className="surface-card flex flex-col justify-between p-5 sm:p-7 lg:col-span-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(183,200,190,0.12)] pb-4">
            <div>
              <span className="font-terminal text-[11px] text-striver-green">
                &gt;_ MEMÓRIA DE CÁLCULO &amp; XML
              </span>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
                Resultado Tributário
              </h2>
            </div>

            <div className="flex rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-void p-0.5 font-terminal text-[11px]">
              <button
                type="button"
                onClick={() => setOutputTab("resumo")}
                className={`px-2.5 py-1 rounded-[2px] ${
                  outputTab === "resumo"
                    ? "bg-slate text-striver-green"
                    : "text-fog hover:text-chalk"
                }`}
              >
                Resumo
              </button>
              <button
                type="button"
                onClick={() => setOutputTab("xml")}
                className={`px-2.5 py-1 rounded-[2px] inline-flex items-center gap-1 ${
                  outputTab === "xml"
                    ? "bg-slate text-striver-green"
                    : "text-fog hover:text-chalk"
                }`}
              >
                <FileCode className="h-3 w-3" />
                XML
              </button>
              <button
                type="button"
                onClick={() => setOutputTab("json")}
                className={`px-2.5 py-1 rounded-[2px] inline-flex items-center gap-1 ${
                  outputTab === "json"
                    ? "bg-slate text-striver-green"
                    : "text-fog hover:text-chalk"
                }`}
              >
                <Code2 className="h-3 w-3" />
                JSON
              </button>
            </div>
          </div>

          {outputTab === "resumo" && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[6px] border border-[rgba(183,200,190,0.16)] bg-void p-4">
                  <span className="font-terminal text-[11px] text-fog">
                    BASE DE CÁLCULO UNIFICADA
                  </span>
                  <div className="mt-1 font-terminal text-[22px] font-semibold text-chalk">
                    {formatBRL(result.baseCalculoUnificada)}
                  </div>
                </div>
                <div className="rounded-[6px] border border-striver-green/40 bg-striver-deep/40 p-4">
                  <span className="font-terminal text-[11px] text-striver-green">
                    TOTAL TRIBUTOS RTC ({result.cargaEfetivaPct.toFixed(2)}%)
                  </span>
                  <div className="mt-1 font-terminal text-[22px] font-semibold text-striver-green">
                    {formatBRL(result.totalTributosRtc)}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[rgba(183,200,190,0.1)] rounded-[6px] border border-[rgba(183,200,190,0.14)] bg-void px-4">
                <div className="flex items-center justify-between py-3 text-[14px]">
                  <span className="text-pearl">
                    CBS (União · {result.aliquotaCbsEfetiva.toFixed(2)}%)
                  </span>
                  <span className="font-terminal text-chalk">
                    {formatBRL(result.valorCbs)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-[14px]">
                  <span className="text-pearl">
                    IBS Estadual ({input.uf} ·{" "}
                    {result.aliquotaIbsUfEfetiva.toFixed(2)}%)
                  </span>
                  <span className="font-terminal text-chalk">
                    {formatBRL(result.valorIbsUf)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-[14px]">
                  <span className="text-pearl">
                    IBS Municipal ({result.aliquotaIbsMunEfetiva.toFixed(2)}%)
                  </span>
                  <span className="font-terminal text-chalk">
                    {formatBRL(result.valorIbsMun)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-[14px]">
                  <span className="text-pearl">
                    Imposto Seletivo ({result.aliquotaIsEfetiva.toFixed(2)}%)
                  </span>
                  <span className="font-terminal text-chalk">
                    {formatBRL(result.valorIs)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3.5 text-[15px] font-medium">
                  <span className="text-chalk">Valor Total da Operação</span>
                  <span className="font-terminal text-striver-green">
                    {formatBRL(result.valorTotalOperacao)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {outputTab === "xml" && (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-terminal text-[11px] text-fog">
                  Grupo &lt;IBSCBS&gt; compatível com NF-e / NFS-e
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(result.xmlGrupoIbsCbs)}
                  className="btn-ghost-pearl py-1 px-2.5 text-[11px]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-striver-green" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? "Copiado" : "Copiar XML"}</span>
                </button>
              </div>
              <pre className="max-h-[340px] overflow-auto rounded-[6px] border border-[rgba(183,200,190,0.16)] bg-void p-4 font-terminal text-[12px] leading-relaxed text-striver-green">
                {result.xmlGrupoIbsCbs}
              </pre>
            </div>
          )}

          {outputTab === "json" && (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-terminal text-[11px] text-fog">
                  Payload para POST {apiConfig.regimeRegularUrl}/regime-geral
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(JSON.stringify(result.jsonPayload, null, 2))
                  }
                  className="btn-ghost-pearl py-1 px-2.5 text-[11px]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-striver-green" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? "Copiado" : "Copiar JSON"}</span>
                </button>
              </div>
              <pre className="max-h-[340px] overflow-auto rounded-[6px] border border-[rgba(183,200,190,0.16)] bg-void p-4 font-terminal text-[12px] leading-relaxed text-pearl">
                {JSON.stringify(result.jsonPayload, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Official API execution bar */}
        <div className="mt-6 border-t border-[rgba(183,200,190,0.12)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-terminal text-[11px] text-fog">
              {apiConfig.mode === "official"
                ? `Alvo: ${apiConfig.regimeRegularUrl}/regime-geral`
                : "Motor Local ativo (clique ao lado para enviar à API Java se estiver rodando)"}
            </span>
            <button
              type="button"
              disabled={loadingApi}
              onClick={handleSendToOfficialApi}
              className="btn-ghost-pearl text-[12px] py-1.5 px-3"
            >
              <Send className="h-3.5 w-3.5 text-striver-green" />
              <span>
                {loadingApi ? "Enviando..." : "Testar na API Receita Federal"}
              </span>
            </button>
          </div>
          {apiStatus && (
            <div className="mt-3 rounded-[4px] border border-[rgba(183,200,190,0.16)] bg-void p-3 font-terminal text-[11px] text-pearl">
              <div className="text-striver-green">Status: {apiStatus}</div>
              {apiResponse && (
                <pre className="mt-1 max-h-28 overflow-auto text-fog">
                  {apiResponse}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
