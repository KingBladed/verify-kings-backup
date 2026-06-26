import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { Wallet as WalletIcon, Plus, TrendingUp, Loader2, CheckCircle2 } from "lucide-react";

const TOPUP_AMOUNTS = [500, 1000, 2000, 5000, 10000, 20000];

export default function Wallet() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number | "">("");
  const [topping, setTopping] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.wallet.get().then((w) => setBalance(w.balance)).finally(() => setLoading(false));
  }, []);

  async function handleTopup() {
    const val = Number(amount);
    if (!val || val < 100) {
      setError("Minimum top-up is ₦100");
      return;
    }
    setError("");
    setTopping(true);
    try {
      const res = await api.wallet.topup(val);
      setBalance(res.balance);
      setSuccess(`₦${val.toLocaleString()} added to your wallet!`);
      setAmount("");
      setTimeout(() => setSuccess(""), 4000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setTopping(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Wallet</h1>
        <p className="text-muted-foreground mt-1">Manage your balance and top-up</p>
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

      {/* Top-up */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <Plus className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">Top Up Wallet</h2>
        </div>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 bg-green-400/10 border border-green-400/20 text-green-400 rounded-lg px-4 py-3 mb-4 text-sm"
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            {success}
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-4 py-3 mb-4 text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Quick amounts */}
        <p className="text-sm font-medium text-foreground mb-3">Quick amounts</p>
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

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₦</span>
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="Enter amount"
              className="w-full bg-muted border border-border rounded-xl pl-8 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
            />
          </div>
          <button
            onClick={handleTopup}
            disabled={topping || !amount}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            {topping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Funds
          </button>
        </div>

        <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
          💡 This is a demo environment. In production, payments would be processed via Paystack or Flutterwave.
        </p>
      </motion.div>
    </div>
  );
}
