import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = "", onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-[24px] bg-surface border border-ring-soft/50 p-5 transition-all duration-300 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] ${onClick ? "cursor-pointer active:scale-[0.99]" : ""} ${className}`}
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {children}
    </div>
  );
}
