import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { ScreenHeader } from "../shared/ScreenHeader";
import { Bubble } from "./Bubble";
import { askAuraFitCoach } from "@/lib/gemini-service";
import { aurafitService } from "@/lib/supabase-service";

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

interface Message {
  id: string;
  who: "bot" | "user";
  text: string;
}

interface ScreenCoachProps {
  subscription?: { plan: string; isActive: boolean };
  onUpgradeClick?: () => void;
}

export function ScreenCoach({ subscription, onUpgradeClick }: ScreenCoachProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const prompts = [
    "Plan a 30-min home workout",
    "Indian high-protein meals",
    "How to lose belly fat?",
    "Help me hit my protein goal",
  ];

  // Load chat history from Supabase/Local storage fallback on mount
  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        setLoadingHistory(true);
        const history = await aurafitService.getChatHistory(MOCK_USER_ID);
        const formatted = history.map((h, i) => ({
          id: i.toString(),
          who: h.who,
          text: h.text,
        }));
        setMessages(formatted);
      } catch (e) {
        console.error("Failed loading chat history:", e);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchChatHistory();
  }, []);

  // Auto scroll behavior
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Free tier limit: 3 user messages (which means total chat history ~6 items)
  const isFree = !subscription || subscription.plan === "Free";
  const userMessageCount = messages.filter(m => m.who === "user").length;
  const isLimitReached = isFree && userMessageCount >= 3;

  const handleSend = async (customMessage?: string) => {
    if (isLimitReached) return;
    
    const textToSend = customMessage || input;
    if (!textToSend.trim() || isTyping) return;

    const userMsgText = textToSend;
    setInput("");
    
    // Add user message locally
    const userMsg: Message = {
      id: Math.random().toString(),
      who: "user",
      text: userMsgText,
    };
    
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Persist user message to Supabase
    await aurafitService.saveChatMessage(MOCK_USER_ID, "user", userMsgText);

    try {
      // Execute the secure Gemini API Server Function
      const historyLog = messages.map((m) => ({
        sender: m.who,
        message: m.text,
      }));

      const res = await (askAuraFitCoach as any)({
        data: {
          message: userMsgText,
          history: historyLog,
        },
      });

      // Save and add bot reply
      const botReplyText = res.text || "I'm offline right now. Check your API settings to reconnect!";
      const botMsg: Message = {
        id: Math.random().toString(),
        who: "bot",
        text: botReplyText,
      };

      setMessages((prev) => [...prev, botMsg]);
      
      // Persist bot reply to Supabase only if it was a successful AI generation
      if (res.success) {
        await aurafitService.saveChatMessage(MOCK_USER_ID, "bot", botReplyText);
      }
    } catch (e) {
      console.error("Error asking Gemini coach:", e);
      const errorMsg: Message = {
        id: Math.random().toString(),
        who: "bot",
        text: "Connection issue. Retrying... or please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMsg]);
      // Do NOT save network errors to chat history
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-10rem)]">
      <ScreenHeader subtitle="Always here to support you" title="AuraFit Coach" />

      {/* Chat scroll section */}
      <div className="flex-1 px-5 flex flex-col gap-3 pb-6 overflow-y-auto max-h-[380px] scrollbar-none">
        {loadingHistory ? (
          <div className="flex items-center justify-center py-10 text-foreground/40 gap-2">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs font-semibold">Retrieving conversation logs...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Sparkles size={24} className="text-accent-fit animate-pulse mb-3" />
            <p className="text-sm font-semibold text-foreground/60">Your wellness logs are empty</p>
            <p className="text-xs text-foreground/40 max-w-[240px] leading-relaxed mt-1 font-medium">
              Start chatting below! I can advise on healthy snacks, full workout splits, or proper recovery.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <Bubble key={msg.id} who={msg.who}>
              {msg.text}
            </Bubble>
          ))
        )}

        {/* Pulsating Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start mb-1 animate-pulse">
            <div className="max-w-[85%] px-4 py-3 bg-surface border border-ring-soft/50 text-foreground/50 rounded-2xl rounded-bl-none text-xs font-semibold flex items-center gap-1.5 shadow-sm">
              <Loader2 size={12} className="animate-spin text-accent-fit" />
              <span>Coach is thinking...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested quick prompt buttons - hidden if limit reached */}
      {!isLimitReached && (
        <div className="px-5 pb-3.5 mt-auto">
          <p className="text-[11px] uppercase tracking-wider text-foreground/40 font-bold mb-2 flex items-center gap-1.5">
            <Sparkles size={11} className="text-accent-fit" /> Suggested Topics
          </p>
          <div className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1 scrollbar-none">
            {prompts.map((p) => (
              <button
                key={p}
                disabled={isTyping}
                onClick={() => handleSend(p)}
                className="shrink-0 px-4 py-2 rounded-full bg-surface border border-ring-soft/50 text-xs text-foreground/80 hover:bg-surface-muted transition-all active:scale-95 font-semibold disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat interactive input bar */}
      <div className="px-5 pb-5">
        {isLimitReached ? (
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-accent-fit/5 border-2 border-accent-fit/20 text-center animate-fade-in shadow-inner">
            <Sparkles size={24} className="text-accent-fit mb-2" />
            <p className="text-sm font-bold text-foreground mb-1">Free Limit Reached</p>
            <p className="text-[11px] text-foreground/60 font-medium mb-3 max-w-[200px]">
              Upgrade to AuraFit Pro for unlimited AI coaching and advanced insights.
            </p>
            <button 
              onClick={onUpgradeClick}
              className="h-10 px-5 rounded-full bg-accent-fit text-accent-fit-foreground text-xs font-bold active:scale-95 transition-transform w-full shadow-sm"
            >
              Unlock Unlimited Access
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-1.5 pl-4 rounded-full bg-surface border border-ring-soft/50 shadow-sm focus-within:border-accent-fit transition-colors">
            <input
              value={input}
              disabled={isTyping}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask your coach anything…"
              className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-foreground/45 disabled:opacity-50"
            />
            <button 
              onClick={() => handleSend()}
              disabled={isTyping || !input.trim()}
              className="h-10 w-10 rounded-full bg-foreground text-background flex items-center justify-center active:scale-95 hover:bg-foreground/90 transition-colors shadow-sm disabled:opacity-50"
            >
              {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
