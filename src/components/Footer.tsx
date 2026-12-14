import React from "react";
import { StriverLogo } from "./StriverLogo";
import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-[rgba(183,200,190,0.12)] bg-charcoal/50 pt-14 pb-8">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <StriverLogo size="lg" />
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-fog">
              Arquitetura de software e soluções fiscais para a Reforma
              Tributária do Consumo (LC 214/2025).
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-void px-3 py-1 font-terminal text-[11px] text-pearl">
              <span className="h-1.5 w-1.5 bg-striver-green inline-block" />
              PORTO ALEGRE · RS · BRASIL
            </div>
          </div>

          <div>
            <h4 className="font-terminal text-[11px] uppercase tracking-wider text-fog">
              MÓDULOS RECEITA FEDERAL RTC
            </h4>
            <ul className="mt-4 space-y-2.5 text-[14px] text-pearl">
              <li className="flex items-center gap-2">
                <span className="font-terminal text-striver-green">&gt;_</span>
                <a
                  href="https://github.com/ReceitaFederal/calculadora-rtc-regime-regular"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-chalk inline-flex items-center gap-1.5"
                >
                  calculadora-rtc-regime-regular
                  <ExternalLink className="h-3 w-3 text-fog" />
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span className="font-terminal text-striver-green">&gt;_</span>
                <a
                  href="https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-chalk inline-flex items-center gap-1.5"
                >
                  calculadora-rtc-simples-nacional
                  <ExternalLink className="h-3 w-3 text-fog" />
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span className="font-terminal text-striver-green">&gt;_</span>
                <a
                  href="https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-chalk inline-flex items-center gap-1.5"
                >
                  calculadora-rtc-gerador-danfse
                  <ExternalLink className="h-3 w-3 text-fog" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-terminal text-[11px] uppercase tracking-wider text-fog">
              ECOSSISTEMA STRIVER DEV
            </h4>
            <ul className="mt-4 space-y-2.5 text-[14px] text-pearl">
              <li>
                <a
                  href="https://striverdev.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="chromatic-link inline-flex items-center gap-1.5"
                >
                  striverdev.vercel.app
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li className="text-fog text-[13px]">
                Stack: Next.js · TypeScript · Tailwind CSS · LC 214/2025
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[rgba(183,200,190,0.12)] pt-6 font-terminal text-[11px] uppercase tracking-wider text-ash sm:flex-row sm:items-center">
          <span>&gt;_ STRIVER DEV · RTC SUITE (CBS / IBS / IS / DANFSe)</span>
          <span>BASEADO NOS REPOSITÓRIOS PÚBLICOS RECEITAFEDERAL</span>
        </div>
      </div>
    </footer>
  );
}
