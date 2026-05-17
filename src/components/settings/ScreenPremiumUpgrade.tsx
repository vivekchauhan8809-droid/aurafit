import React, { useState, useEffect } from "react";
import { Check, Crown, Zap, Shield, Sparkles, X } from "lucide-react";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/razorpay-server";
import { Logo } from "../shared/Logo";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

interface ScreenPremiumUpgradeProps {
  onClose: () => void;
  onUpgradeSuccess: (plan: string, txId: string) => Promise<boolean>;
  currentPlan?: string;
}

const PLANS = [
  {
    id: "Starter",
    price: "₹99",
    billing: "per month",
    features: [
      "Basic AI coach access",
      "Basic workout tracking",
      "Basic nutrition logging",
    ],
    amount: 99,
  },
  {
    id: "Pro",
    popular: true,
    price: "₹499",
    billing: "per month",
    features: [
      "Advanced AI coaching",
      "Advanced nutrition insights",
      "Personalized workout plans",
      "Progress analytics",
      "Full workout history",
    ],
    amount: 499,
  },
  {
    id: "Elite",
    price: "₹999",
    billing: "per month",
    features: [
      "Everything in Pro",
      "Priority AI responses",
      "Advanced wellness insights",
      "Premium future features",
      "Advanced personalization",
    ],
    amount: 999,
  },
];

export function ScreenPremiumUpgrade({ onClose, onUpgradeSuccess, currentPlan = "Free" }: ScreenPremiumUpgradeProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async (plan: typeof PLANS[0]) => {
    try {
      setLoading(plan.id);
      setError(null);

      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error("Razorpay SDK failed to load. Are you online?");
      }

      // Create Order on Server
      const orderRes = await (createRazorpayOrder as any)({ data: plan.amount });
      if (!orderRes.success) throw new Error(orderRes.error);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SqLTIMtswP2fzn",
        amount: orderRes.order.amount,
        currency: orderRes.order.currency,
        name: "AuraFit",
        description: `${plan.id} Plan Upgrade`,
        image: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png", // Demo Custom Logo
        order_id: orderRes.order.id,
        handler: async function (response: any) {
          // Verify on Server
          const verifyRes = await (verifyRazorpayPayment as any)({
            data: {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }
          });

          if (verifyRes.success) {
            await onUpgradeSuccess(plan.id, response.razorpay_payment_id);
            onClose();
          } else {
            setError(verifyRes.error || "Payment verification failed.");
            setLoading(null);
          }
        },
        prefill: {
          name: "AuraFit User",
          email: "user@aurafit.app",
        },
        theme: {
          color: "#000000",
        },
        modal: {
          ondismiss: function () {
            setLoading(null);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        setError(response.error.description);
        setLoading(null);
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto animate-fade-in flex flex-col max-w-[480px] mx-auto w-full shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between p-5 bg-background/80 backdrop-blur-md border-b border-ring-soft/30">
        <div className="flex items-center gap-2">
          <Logo size={28} />
          <span className="font-bold text-foreground text-lg tracking-tight">AuraFit Pro</span>
        </div>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-surface hover:bg-surface-muted transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="p-5 flex-1 pb-20">
        <div className="text-center mb-8 mt-2">
          <h2 className="text-2xl font-bold text-foreground tracking-tight mb-2">
            Unlock your full potential
          </h2>
          <p className="text-sm text-foreground/60 font-medium max-w-[280px] mx-auto">
            Get personalized insights, advanced tracking, and priority AI coaching.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-semibold flex items-start gap-2">
            <Shield size={16} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            return (
              <div 
                key={plan.id}
                className={`relative p-5 rounded-3xl border-2 transition-all duration-300 ${
                  plan.popular ? "border-accent-fit shadow-xl shadow-accent-fit/5 bg-accent-fit/5" : "border-ring-soft/50 bg-surface/50"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent-fit text-accent-fit-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Zap size={10} fill="currentColor" /> Most Popular
                  </div>
                )}
                
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{plan.id}</h3>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black tracking-tighter text-foreground">{plan.price}</span>
                      <span className="text-xs font-semibold text-foreground/40">{plan.billing}</span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm font-medium text-foreground/70">
                      <div className="w-5 h-5 rounded-full bg-accent-fit/20 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={12} className="text-accent-fit" strokeWidth={3} />
                      </div>
                      {feat}
                    </li>
                  ))}
                </ul>

                <button
                  disabled={isCurrent || loading !== null}
                  onClick={() => handlePayment(plan)}
                  className={`w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center transition-all ${
                    isCurrent 
                      ? "bg-surface-muted text-foreground/40 border border-ring-soft/30 cursor-not-allowed" 
                      : plan.popular
                        ? "bg-foreground text-background hover:bg-foreground/90 active:scale-[0.98] shadow-md"
                        : "bg-surface text-foreground border border-ring-soft hover:bg-surface-muted active:scale-[0.98]"
                  }`}
                >
                  {loading === plan.id ? (
                    <div className="w-5 h-5 border-2 border-background/20 border-t-background rounded-full animate-spin" />
                  ) : isCurrent ? (
                    "Current Plan"
                  ) : (
                    "Select Plan"
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] font-semibold text-foreground/40">
          <Shield size={12} />
          Secure payment powered by Razorpay
        </div>
      </div>
    </div>
  );
}
