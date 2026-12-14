"use client";

import React, { useEffect, useRef } from "react";
import { ArrowRight, ShieldCheck, FileCode2, Calculator } from "lucide-react";

interface AuroraHeroProps {
  onStartCalculator: () => void;
  onOpenApiConfig: () => void;
  apiMode: "local" | "official";
}

interface Particle {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export function AuroraHero({
  onStartCalculator,
  onOpenApiConfig,
  apiMode,
}: AuroraHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const particles: Particle[] = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 8 + Math.random() * 18,
      speed: 0.25 + Math.random() * 0.65,
      alpha: 0.12 + Math.random() * 0.38,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.speed;
        if (p.x > width + p.len) {
          p.x = -p.len;
          p.y = Math.random() * height;
        }
        ctx.strokeStyle = `rgba(107, 225, 73, ${p.alpha})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.len, p.y);
        ctx.stroke();
      }
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <section className="no-print relative overflow-hidden border-b border-[rgba(183,200,190,0.12)] pt-14 pb-16 sm:pt-20 sm:pb-20">
      {/* Drifting particle canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      />

      {/* Striver radial aurora glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-webgl-aurora)" }}
      />
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[760px] -translate-x-1/2 rounded-full bg-striver-green/20 blur-[95px] opacity-55" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 text-center">
        <div className="mb-6 flex justify-center">
          <span className="eyebrow-pill">
            <span className="h-1.5 w-1.5 bg-striver-green inline-block" />
            REFORMA TRIBUTÁRIA · RECEITA FEDERAL RTC · LC 214/2025
          </span>
        </div>

        <h1 className="font-display-tight mx-auto max-w-4xl text-[40px] sm:text-[56px] lg:text-[64px] font-normal text-chalk">
          Calculadora RTC &amp;{" "}
          <span className="font-editorial italic text-striver-green">
            Engenharia Fiscal
          </span>{" "}
          Striver Dev
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[16px] sm:text-[18px] leading-[1.45] tracking-[-0.01em] text-fog">
          Suíte unificada para os repositórios oficiais da{" "}
          <span className="text-pearl">Receita Federal</span>: Regime Regular
          (CBS, IBS e Imposto Seletivo), Simples Nacional e Gerador de DANFSe
          com geração de XML e integração via API.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onStartCalculator}
            className="btn-pill-chalk"
          >
            <span>Abrir Calculadora RTC</span>
            <span className="btn-circle">
              <ArrowRight className="h-4 w-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenApiConfig}
            className="btn-ghost-pearl"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiMode === "official" ? "bg-striver-green" : "bg-fog"
              }`}
            />
            <span>
              {apiMode === "official"
                ? "Modo API Oficial Ativo"
                : "Configurar API Receita Federal"}
            </span>
          </button>
        </div>

        {/* Trust / Spec badges */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-[12px] text-pearl">
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-charcoal/80 px-3 py-1.5">
            <Calculator className="h-3.5 w-3.5 text-striver-green" />
            <span className="font-terminal">Regime Regular · CBS / IBS / IS</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-charcoal/80 px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-striver-green" />
            <span className="font-terminal">Simples Nacional · Anexos I–V</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-[rgba(183,200,190,0.2)] bg-charcoal/80 px-3 py-1.5">
            <FileCode2 className="h-3.5 w-3.5 text-striver-green" />
            <span className="font-terminal">Gerador DANFSe · XML → PDF</span>
          </div>
        </div>
      </div>
    </section>
  );
}
