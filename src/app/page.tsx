"use client";

import React, { useRef, useState } from "react";
import { StriverLogo } from "@/components/StriverLogo";
import { AuroraHero } from "@/components/AuroraHero";
import { RegimeRegularTab } from "@/components/RegimeRegularTab";
import { SimplesNacionalTab } from "@/components/SimplesNacionalTab";
import { DanfseTab } from "@/components/DanfseTab";
import { ApiConfigModal } from "@/components/ApiConfigModal";
import { Footer } from "@/components/Footer";
import { ApiEndpointsConfig, DEFAULT_API_CONFIG } from "@/lib/rtc-engine";
import { Settings2, ArrowRight } from "lucide-react";

type ActiveTab = "regime-regular" | "simples-nacional" | "danfse";

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("regime-regular");
  const [apiConfig, setApiConfig] =
    useState<ApiEndpointsConfig>(DEFAULT_API_CONFIG);
  const [configOpen, setConfigOpen] = useState(false);
  const workspaceRef = useRef<HTMLElement | null>(null);

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-void text-pearl">
      {/* Header matching Striver Dev */}
      <header className="no-print sticky top-0 z-40 border-b border-[rgba(183,200,190,0.12)] bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3.5 sm:px-6">
          <StriverLogo subtitle="Código, Performance e Evolução" />

          <nav className="hidden items-center gap-7 text-[14px] md:flex">
            <button
              type="button"
              onClick={() => {
                setActiveTab("regime-regular");
                scrollToWorkspace();
              }}
              className={`pb-1 transition ${
                activeTab === "regime-regular"
                  ? "border-b border-striver-green text-chalk"
                  : "text-pearl hover:text-chalk"
              }`}
            >
              Regime Regular
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("simples-nacional");
                scrollToWorkspace();
              }}
              className={`pb-1 transition ${
                activeTab === "simples-nacional"
                  ? "border-b border-striver-green text-chalk"
                  : "text-pearl hover:text-chalk"
              }`}
            >
              Simples Nacional
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("danfse");
                scrollToWorkspace();
              }}
              className={`pb-1 transition ${
                activeTab === "danfse"
                  ? "border-b border-striver-green text-chalk"
                  : "text-pearl hover:text-chalk"
              }`}
            >
              Gerador DANFSe
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setConfigOpen(true)}
              className="btn-ghost-pearl hidden sm:inline-flex py-1.5 px-3 text-[12px]"
            >
              <Settings2 className="h-3.5 w-3.5 text-striver-green" />
              <span>APIs</span>
            </button>

            <button
              type="button"
              onClick={scrollToWorkspace}
              className="btn-pill-chalk"
            >
              <span>Calcular</span>
              <span className="btn-circle">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <AuroraHero
        onStartCalculator={scrollToWorkspace}
        onOpenApiConfig={() => setConfigOpen(true)}
        apiMode={apiConfig.mode}
      />

      {/* Main Workspace */}
      <main
        ref={workspaceRef}
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 sm:py-16"
      >
        {/* Tab Switcher */}
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("regime-regular")}
              className={`rounded-[3px] border px-4 py-2 font-terminal text-[12px] transition ${
                activeTab === "regime-regular"
                  ? "border-striver-green bg-slate text-chalk"
                  : "border-[rgba(183,200,190,0.2)] bg-charcoal text-fog hover:text-pearl"
              }`}
            >
              &gt;_ 01 · Regime Regular
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("simples-nacional")}
              className={`rounded-[3px] border px-4 py-2 font-terminal text-[12px] transition ${
                activeTab === "simples-nacional"
                  ? "border-striver-green bg-slate text-chalk"
                  : "border-[rgba(183,200,190,0.2)] bg-charcoal text-fog hover:text-pearl"
              }`}
            >
              &gt;_ 02 · Simples Nacional
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("danfse")}
              className={`rounded-[3px] border px-4 py-2 font-terminal text-[12px] transition ${
                activeTab === "danfse"
                  ? "border-striver-green bg-slate text-chalk"
                  : "border-[rgba(183,200,190,0.2)] bg-charcoal text-fog hover:text-pearl"
              }`}
            >
              &gt;_ 03 · Gerador DANFSe
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConfigOpen(true)}
            className="inline-flex items-center gap-2 font-terminal text-[11px] text-fog hover:text-chalk sm:hidden"
          >
            <Settings2 className="h-3.5 w-3.5 text-striver-green" />
            <span>Configurar APIs</span>
          </button>
        </div>

        {activeTab === "regime-regular" && (
          <RegimeRegularTab apiConfig={apiConfig} />
        )}
        {activeTab === "simples-nacional" && (
          <SimplesNacionalTab apiConfig={apiConfig} />
        )}
        {activeTab === "danfse" && <DanfseTab apiConfig={apiConfig} />}
      </main>

      <Footer />

      <ApiConfigModal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        config={apiConfig}
        onSave={setApiConfig}
      />
    </div>
  );
}
