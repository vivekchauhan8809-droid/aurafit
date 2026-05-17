import React from "react";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  return (
    <header className="px-6 pt-10 pb-5">
      {subtitle && (
        <p className="text-[13px] uppercase tracking-[0.15em] text-foreground/40 font-semibold mb-1">
          {subtitle}
        </p>
      )}
      <h1 className="text-3xl leading-tight font-bold tracking-tight text-foreground">
        {title}
      </h1>
    </header>
  );
}
