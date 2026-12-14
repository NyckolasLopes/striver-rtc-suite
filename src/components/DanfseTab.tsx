"use client";

import React, { useMemo, useState } from "react";
import {
  ApiEndpointsConfig,
  SAMPLE_NFSE_XML,
  formatBRL,
  parseNfseXml,
} from "@/lib/rtc-engine";
import { FileUp, Printer, FileDown, Sparkles } from "lucide-react";

interface DanfseTabProps {
  apiConfig: ApiEndpointsConfig;
}

export function DanfseTab({ apiConfig }: DanfseTabProps) {
  const [xmlContent, setXmlContent] = useState<string>(SAMPLE_NFSE_XML);
  const [stc, setStc] = useState<"0" | "1" | "2">("0");
  const [canhoto, setCanhoto] = useState<boolean>(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [apiMessage, setApiMessage] = useState<string | null>(null);

  const parsed = useMemo(() => parseNfseXml(xmlContent), [xmlContent]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setXmlContent(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleGenerateOfficialPdf = async () => {
    setDownloadingPdf(true);
    setApiMessage(null);
    try {
      const target = `${apiConfig.danfseUrl}?stc=${stc}&canhoto=${canhoto}`;
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "x-target-url": target,
          "x-target-content-type": "application/xml",
        },
        body: xmlContent,
      });

      if (
        res.ok &&
        res.headers.get("content-type")?.includes("application/pdf")
      ) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `DANFSe-${parsed.numero}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        setApiMessage("PDF oficial gerado pela API Go da Receita Federal!");
      } else {
        const txt = await res.text();
        setApiMessage(
          `API indisponível ou retornou erro (HTTP ${res.status}): ${txt.slice(0, 140)}`
        );
      }
    } catch {
      setApiMessage("Falha ao conectar ao serviço Go de DANFSe.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: XML Input & Controls */}
      <div className="no-print surface-card p-5 sm:p-7 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-[rgba(183,200,190,0.12)] pb-4">
          <div>
            <span className="font-terminal text-[11px] text-striver-green">
              &gt;_ 03 · GERADOR DE DANFSe (GO + WASM/PDF)
            </span>
            <h2 className="mt-1 text-[22px] font-medium tracking-[-0.03em] text-chalk">
              Entrada XML NFS-e
            </h2>
          </div>
          <span className="rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-void px-2.5 py-1 font-terminal text-[11px] text-fog">
            POST /api/danfse
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="btn-ghost-pearl text-[12px] py-1.5 px-3 cursor-pointer">
            <FileUp className="h-3.5 w-3.5 text-striver-green" />
            <span>Importar .XML</span>
            <input
              type="file"
              accept=".xml,text/xml"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
          <button
            type="button"
            onClick={() => setXmlContent(SAMPLE_NFSE_XML)}
            className="btn-ghost-pearl text-[12px] py-1.5 px-3"
          >
            <Sparkles className="h-3.5 w-3.5 text-striver-green" />
            <span>XML Exemplo Striver</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12px] text-fog">
              Situação (stc)
            </label>
            <select
              className="striver-input"
              value={stc}
              onChange={(e) => setStc(e.target.value as "0" | "1" | "2")}
            >
              <option value="0">0 — Válida</option>
              <option value="1">1 — Substituída</option>
              <option value="2">2 — Cancelada</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center justify-between rounded-[3px] border border-[rgba(135,156,144,0.45)] bg-graphite px-3 py-2 text-[13px] text-pearl">
              <span>Exibir Canhoto</span>
              <input
                type="checkbox"
                checked={canhoto}
                onChange={(e) => setCanhoto(e.target.checked)}
                className="accent-striver-green h-4 w-4"
              />
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block font-terminal text-[11px] text-fog">
            Conteúdo XML da NFS-e (máx. 5 MiB)
          </label>
          <textarea
            rows={12}
            className="striver-input font-terminal text-[11px] leading-relaxed"
            value={xmlContent}
            onChange={(e) => setXmlContent(e.target.value)}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-pill-chalk"
          >
            <span>Imprimir / Salvar PDF</span>
            <span className="btn-circle">
              <Printer className="h-4 w-4" />
            </span>
          </button>

          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleGenerateOfficialPdf}
            className="btn-ghost-pearl text-[12px]"
          >
            <FileDown className="h-4 w-4 text-striver-green" />
            <span>
              {downloadingPdf ? "Gerando PDF..." : "Gerar via API Go (:8081)"}
            </span>
          </button>
        </div>

        {apiMessage && (
          <div className="mt-3 rounded-[4px] border border-[rgba(183,200,190,0.2)] bg-void p-3 font-terminal text-[11px] text-pearl">
            {apiMessage}
          </div>
        )}
      </div>

      {/* Right: Printable DANFSe Preview */}
      <div className="lg:col-span-7">
        <div className="print-only-sheet relative overflow-hidden rounded-[8px] border border-[rgba(183,200,190,0.24)] bg-white p-6 text-zinc-900 shadow-2xl">
          {stc !== "0" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="-rotate-30 border-4 border-red-600/35 px-6 py-2 font-terminal text-4xl font-bold tracking-widest text-red-600/30 uppercase">
                {stc === "1" ? "SUBSTITUÍDA" : "CANCELADA"}
              </span>
            </div>
          )}

          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-zinc-900 pb-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Documento Auxiliar da Nota Fiscal de Serviço Eletrônica
              </div>
              <h3 className="text-[20px] font-bold tracking-tight text-zinc-900">
                DANFSe · Padrão Nacional RTC
              </h3>
              <div className="mt-1 text-[12px] text-zinc-600">
                Município Emissor: <strong>{parsed.municipioEmissor}</strong>
              </div>
            </div>
            <div className="text-right font-mono text-[12px]">
              <div className="text-[10px] uppercase text-zinc-500">
                Número NFS-e
              </div>
              <div className="text-[18px] font-bold text-zinc-900">
                {parsed.numero}
              </div>
              <div className="text-[11px] text-zinc-600">
                Emissão: {parsed.dataEmissao.slice(0, 16).replace("T", " ")}
              </div>
            </div>
          </div>

          {/* Chave */}
          <div className="mt-3 rounded bg-zinc-100 px-3 py-2 font-mono text-[11px] text-zinc-800">
            <span className="font-bold uppercase text-zinc-500">
              Chave de Acesso:{" "}
            </span>
            {parsed.chaveAcesso}
          </div>

          {/* Prestador & Tomador */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded border border-zinc-300 p-3">
              <div className="text-[10px] font-bold uppercase text-zinc-500">
                Prestador de Serviços
              </div>
              <div className="mt-1 text-[13px] font-bold text-zinc-900">
                {parsed.prestadorNome}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-700">
                CNPJ: {parsed.prestadorCnpj}
              </div>
            </div>
            <div className="rounded border border-zinc-300 p-3">
              <div className="text-[10px] font-bold uppercase text-zinc-500">
                Tomador de Serviços
              </div>
              <div className="mt-1 text-[13px] font-bold text-zinc-900">
                {parsed.tomadorNome}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-700">
                CPF/CNPJ: {parsed.tomadorDoc}
              </div>
            </div>
          </div>

          {/* Discriminação */}
          <div className="mt-4 rounded border border-zinc-300 p-3">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase text-zinc-500">
              <span>Discriminação dos Serviços</span>
              <span>cTribNac: {parsed.codigoTributacao}</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-800">
              {parsed.descricaoServico}
            </p>
          </div>

          {/* Valores & RTC */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            <div className="rounded border border-zinc-300 p-2.5">
              <div className="text-[10px] uppercase text-zinc-500">
                Valor Serviço
              </div>
              <div className="mt-1 font-mono text-[13px] font-bold">
                {formatBRL(parsed.valorServico)}
              </div>
            </div>
            <div className="rounded border border-zinc-300 p-2.5">
              <div className="text-[10px] uppercase text-zinc-500">
                ISSQN ({parsed.aliquotaIss}%)
              </div>
              <div className="mt-1 font-mono text-[13px] font-bold">
                {formatBRL(parsed.valorIss)}
              </div>
            </div>
            <div className="rounded border border-emerald-700/30 bg-emerald-50 p-2.5">
              <div className="text-[10px] uppercase text-emerald-800">
                CBS (RTC)
              </div>
              <div className="mt-1 font-mono text-[13px] font-bold text-emerald-900">
                {formatBRL(parsed.valorCbs)}
              </div>
            </div>
            <div className="rounded border border-emerald-700/30 bg-emerald-50 p-2.5">
              <div className="text-[10px] uppercase text-emerald-800">
                IBS (RTC)
              </div>
              <div className="mt-1 font-mono text-[13px] font-bold text-emerald-900">
                {formatBRL(parsed.valorIbs)}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded border border-zinc-900 bg-zinc-900 p-2.5 text-white">
              <div className="text-[10px] uppercase text-zinc-300">
                Valor Líquido
              </div>
              <div className="mt-1 font-mono text-[13px] font-bold">
                {formatBRL(parsed.valorLiquido)}
              </div>
            </div>
          </div>

          {canhoto && (
            <div className="mt-5 border-t-2 border-dashed border-zinc-400 pt-3 text-[11px] text-zinc-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  Recebemos de <strong>{parsed.prestadorNome}</strong> os
                  serviços constantes da NFS-e nº{" "}
                  <strong>{parsed.numero}</strong>.
                </span>
                <span className="font-mono">
                  Data: ___/___/_____ · Assinatura: ______________________
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
