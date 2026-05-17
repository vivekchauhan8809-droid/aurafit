import React from "react";

interface BubbleProps {
  who: "bot" | "user";
  children: React.ReactNode;
}

export function Bubble({ who, children }: BubbleProps) {
  const isUser = who === "user";
  
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-1`}>
      <div
        className={`max-w-[85%] px-4 py-3 text-[14px] leading-relaxed rounded-2xl transition-all duration-300 shadow-sm ${
          isUser
            ? "bg-foreground text-background rounded-br-none"
            : "bg-surface border border-ring-soft/50 text-foreground/90 rounded-bl-none"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
