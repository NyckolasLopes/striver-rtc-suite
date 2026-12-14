import React from "react";

interface StriverLogoProps {
  subtitle?: string;
  size?: "sm" | "lg";
}

export function StriverLogo({
  subtitle = "Código, Performance e Evolução",
  size = "sm",
}: StriverLogoProps) {
  const iconSize = size === "lg" ? 42 : 36;
  const titleClass = size === "lg" ? "text-[21px]" : "text-[18px]";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/favicon.png"
        alt="Striver Icon"
        width={iconSize}
        height={iconSize}
        className="rounded-md object-contain shrink-0"
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-sans font-medium tracking-[-0.04em] text-chalk ${titleClass}`}
        >
          Striver Dev
        </span>
        <span className="mt-1 text-[11px] font-normal tracking-[-0.01em] text-fog">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
