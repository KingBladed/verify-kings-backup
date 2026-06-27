import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  Wallet as WalletIcon,
  Plus,
  TrendingUp,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

const TOPUP_AMOUNTS = [500, 1000, 2000, 5000, 10000, 20000];

// Extend window for Paystack inline.js
declare global {
  interface Window {
    PaystackPop: {
      setup: (opts: {
        key: string;
        email: string;
        amount: number;
        currency: string;
        ref: string;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

export default function Wallet() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [scriptReady, setScriptReady] = useState(false);

  // Load Paystack inline.js once
  useEffect(() => {
    if (window.PaystackPop) { setScriptReady(true); return; }
    if (document.getElementById("paystack-script")) return;
    const script = document.createElement("script");
    script.id = "paystack-script";
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => setScriptReady(true);
    document.body.appendChild(script);
  }, []);

  const fetchBalance = useCallback(async () => {
    setLoading(true);
    try {
      const w = await api.wallet.get();
      setBalance(w.balance);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBalance(); }, [fetchBalance]);

  async function handlePay() {
    const val = Number(amount);
    setError("");

    if (!val || val < 100) { setError("Minimum top-up is ₦100"); return; }
    if (!scriptReady || !window.PaystackPop) {
      setError("Payment script is still loading — please wait a moment and try again.");
      return;
    }

    setBusy(true);
    try {
      // Step 1: backend generates a server-owned reference (proves user identity before popup)
      const init = await api.payments.initialize(val);

      // Step 2: open Paystack inline popup using the server-issued reference
      const handler = window.PaystackPop.setup({
        key: init.publicKey,
        email: init.email,
        amount: init.amount * 100, // Paystack expects kobo
        currency: "NGN",
        ref: init.reference,
        callback: async (response) => {
          // Step 3: verify on our backend (ownership + Paystack status check)
          try {
            const result = await api.payments.verify(response.reference);
            setBalance(result.balance);
            setSuccess(`₦${result.added.toLocaleString()} added to your wallet!`);
            setAmount("");
            setTimeout(() => setSuccess(""), 7000);
          } catch (e: any) {
            setError(e.message || "Verification failed. Contact support with your payment reference.");
          } finally {
            setBusy(false);
          }
        },
        onClose: () => {
          setBusy(false);
        },
      });

      handler.openIframe();
    } catch (e: any) {
      setError(e.message || "Could not start payment. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Wallet</h1>
        <p className="text-muted-foreground mt-1">Fund your account to buy virtual numbers</p>
      </div>

      {/* Balance card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 rounded-2xl p-8 mb-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center">
              <WalletIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-sm text-primary font-medium">Verify Kings Wallet</p>
            </div>
          </div>
          {loading ? (
            <div className="h-12 w-40 bg-primary/10 rounded-xl animate-pulse" />
          ) : (
            <p className="text-5xl font-bold text-foreground">
              ₦<span className="tabular-nums">{balance?.toLocaleString() ?? "0"}</span>
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-green-400" />
            Ready to spend on virtual numbers
          </p>
        </div>
      </motion.div>

      {/* Fund wallet */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <Plus className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">Fund Wallet</h2>
        </div>

        <AnimatePresence mode="wait">
          {success && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-green-400/10 border border-green-400/20 text-green-400 rounded-lg px-4 py-3 mb-4 text-sm"
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              {success}
            </motion.div>
          )}
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-4 py-3 mb-4 text-sm"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-sm font-medium text-foreground mb-3">Select amount</p>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {TOPUP_AMOUNTS.map((a) => (
            <button
              key={a}
              onClick={() => setAmount(a)}
              className={`py-2.5 rounded-xl text-sm font-medium transition border ${
                amount === a
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              ₦{a.toLocaleString()}
            </button>
          ))}
        </div>

        <div className="flex gap-3 mb-5">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
              ₦
            </span>
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="Custom amount"
              className="w-full bg-muted border border-border rounded-xl pl-8 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
            />
          </div>
          <button
            onClick={handlePay}
            disabled={busy || !amount}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 whitespace-nowrap"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {busy ? "Processing…" : "Pay"}
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Pay with Paystack
              </>
            )}
          </button>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pt-4 border-t border-border">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            Secured by Paystack
          </div>
          <span>·</span>
          <span>Cards</span>
          <span>·</span>
          <span>Bank transfer</span>
          <span>·</span>
          <span>USSD</span>
        </div>
      </motion.div>
    </div>
  );
}
