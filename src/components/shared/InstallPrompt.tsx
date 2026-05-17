import React, { useState, useEffect } from "react";
import { Download, Sparkles, X } from "lucide-react";
import { Card } from "./Card";

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Only show if the user hasn't dismissed it in this session
      if (!sessionStorage.getItem("aurafit_install_dismissed")) {
        setVisible(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User installation decision: ${outcome}`);
    
    setDeferredPrompt(null);
    setVisible(false);
  };

  const handleDismiss = () => {
    sessionStorage.setItem("aurafit_install_dismissed", "true");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2.5rem)] max-w-sm animate-fade-in-up">
      <Card className="p-4 bg-gradient-to-r from-accent-fit via-blue-600 to-blue-700 text-white shadow-2xl border-none flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-2xl backdrop-blur-md">
            <Sparkles size={20} className="text-amber-300 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">Install AuraFit App</h4>
            <p className="text-[11px] text-white/80 font-medium">Add to your home screen for quick, offline access!</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleInstallClick}
            className="bg-white text-blue-700 hover:bg-white/95 active:scale-95 transition-all text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-md"
          >
            <Download size={13} />
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="text-white/60 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </Card>
    </div>
  );
}
