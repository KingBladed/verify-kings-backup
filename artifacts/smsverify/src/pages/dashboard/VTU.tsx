import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, DataPlan } from "@/lib/api";
import { Smartphone, Wifi, CheckCircle2, Loader2, AlertCircle, Zap } from "lucide-react";

const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"] as const;
type Network = typeof NETWORKS[number];

const NETWORK_COLORS: Record<Network, string> = {
  MTN: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
  Airtel: "bg-red-500/10 border-red-500/30 text-red-400",
  Glo: "bg-green-500/10 border-green-500/30 text-green-400",
  "9mobile": "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
};

const AIRTIME_PRESETS = [100, 200, 500, 1000, 2000, 5000];

type VtuTab = "data" | "airtime";

export default function VTU() {
  const [tab, setTab] = useState<VtuTab>("data");
  const [allPlans, setAllPlans] = useState<DataPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [network, setNetwork] = useState<Network>("MTN");
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [phone, setPhone] = useState("");
  const [airtimeAmount, setAirtimeAmount] = useState<number | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.vtu.plans().then((p) => {
      setAllPlans(p);
      const first = p.find((x) => x.network === "MTN");
      if (first) setSelectedPlan(first);
    }).finally(() => setLoading(false));
  }, []);

  const networkPlans = allPlans.filter((p) => p.network === network);

  function selectNetwork(n: Network) {
    setNetwork(n);
    const first = allPlans.find((p) => p.network === n);
    setSelectedPlan(first ?? null);
    setError(""); setSuccess("");
  }

  async function handleDataOrder() {
    if (!selectedPlan) return;
    setError(""); setSuccess("");
    if (!phone.trim()) { setError("Enter a phone number"); return; }

    setBusy(true);
    try {
      const result = await api.vtu.data({ planId: selectedPlan.id, phoneNumber: phone });
      setSuccess(`${result.message} New balance: ₦${result.balance.toLocaleString()}.`);
      setPhone("");
      setTimeout(() => setSuccess(""), 10000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleAirtimeOrder() {
    const val = Number(airtimeAmount);
    setError(""); setSuccess("");
    if (!val || val < 50) { setError("Minimum airtime is ₦50"); return; }
    if (!phone.trim()) { setError("Enter a phone number"); return; }

    setBusy(true);
    try {
      const result = await api.vtu.airtime({ network, phoneNumber: phone, amount: val });
      setSuccess(`${result.message} New balance: ₦${result.balance.toLocaleString()}.`);
      setPhone(""); setAirtimeAmount("");
      setTimeout(() => setSuccess(""), 10000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Data & Airtime</h1>
        <p className="text-muted-foreground mt-1">
          Buy mobile data and airtime for MTN, Airtel, Glo, and 9mobile
        </p>
      </div>

      <div className="max-w-2xl">
        {/* Tab selector */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-6">
          {(["data", "airtime"] as VtuTab[]).map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(""); setSuccess(""); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition capitalize ${
                tab === t
                  ? "bg-card text-foreground shadow-sm border border-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              {t === "data" ? <Wifi className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
              {t === "data" ? "Mobile Data" : "Airtime"}
            </button>
          ))}
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          {/* Network selector */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">Network</label>
            <div className="grid grid-cols-4 gap-2">
              {NETWORKS.map((n) => (
                <button key={n} onClick={() => selectNetwork(n)}
                  className={`py-2.5 rounded-xl text-sm font-bold transition border ${
                    network === n
                      ? NETWORK_COLORS[n]
                      : "border-border text-muted-foreground hover:border-border/80"
                  }`}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {success && (
              <motion.div key="s" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-2 bg-green-400/10 border border-green-400/20 text-green-400 rounded-lg px-4 py-3 text-sm">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />{success}
              </motion.div>
            )}
            {error && (
              <motion.div key="e" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-4 py-3 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
              </motion.div>
            )}
          </AnimatePresence>

          {tab === "data" ? (
            <>
              {/* Data plan selector */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">Data Plan</label>
                <div className="grid grid-cols-2 gap-2">
                  {networkPlans.map((p) => (
                    <button key={p.id} onClick={() => setSelectedPlan(p)}
                      className={`p-3 rounded-xl text-left transition border ${
                        selectedPlan?.id === p.id
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/40"
                      }`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-foreground text-sm">{p.size}</span>
                        <span className="text-primary font-bold text-sm">₦{p.price.toLocaleString()}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{p.validity}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="08012345678"
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                />
              </div>

              {selectedPlan && (
                <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{selectedPlan.label}</p>
                    <p className="text-xs text-muted-foreground">Valid for {selectedPlan.validity}</p>
                  </div>
                  <p className="text-2xl font-bold text-primary">₦{selectedPlan.price.toLocaleString()}</p>
                </div>
              )}

              <button onClick={handleDataOrder} disabled={busy || !selectedPlan}
                className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2">
                {busy
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                  : <><Wifi className="w-4 h-4" /> Buy {selectedPlan?.size ?? "Data"} — ₦{selectedPlan?.price.toLocaleString() ?? "0"}</>}
              </button>
            </>
          ) : (
            <>
              {/* Airtime amount presets */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">Amount</label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {AIRTIME_PRESETS.map((a) => (
                    <button key={a} onClick={() => setAirtimeAmount(a)}
                      className={`py-2.5 rounded-xl text-sm font-medium transition border ${
                        airtimeAmount === a
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}>
                      ₦{a.toLocaleString()}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₦</span>
                  <input type="number" value={airtimeAmount} min={50} max={50000}
                    onChange={(e) => setAirtimeAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="Custom amount"
                    className="w-full bg-muted border border-border rounded-xl pl-8 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>
              </div>

              {/* Phone input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="08012345678"
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
                />
              </div>

              {airtimeAmount && (
                <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{network} airtime to {phone || "your number"}</p>
                  <p className="text-2xl font-bold text-primary">₦{Number(airtimeAmount).toLocaleString()}</p>
                </div>
              )}

              <button onClick={handleAirtimeOrder} disabled={busy || !airtimeAmount}
                className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2">
                {busy
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                  : <><Zap className="w-4 h-4" /> Send Airtime — ₦{Number(airtimeAmount || 0).toLocaleString()}</>}
              </button>
            </>
          )}

          <div className="grid grid-cols-3 gap-3 pt-1 border-t border-border">
            {[["⚡", "Instant", "Delivered in minutes"], ["🔒", "Secure", "Wallet-based payment"], ["📞", "Any number", "All Nigerian networks"]].map(([icon, title, desc]) => (
              <div key={title} className="text-center">
                <div className="text-xl mb-1">{icon}</div>
                <p className="text-xs font-medium text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
