import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, SocialService } from "@/lib/api";
import {
  TrendingUp, Users, Heart, Play, CheckCircle2,
  Loader2, AlertCircle, ExternalLink, Star
} from "lucide-react";

const PLATFORM_ICONS: Record<string, string> = {
  Instagram: "📸", TikTok: "🎵", YouTube: "▶️",
  "X (Twitter)": "✖️", Facebook: "👥",
};

const QTY_PRESETS = [100, 500, 1000, 5000, 10000, 50000];

function calcPrice(service: SocialService, qty: number): number {
  return Math.ceil((service.pricePerK / 1000) * qty);
}

export default function Social() {
  const [services, setServices] = useState<SocialService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<SocialService | null>(null);
  const [activePlatform, setActivePlatform] = useState("Instagram");
  const [profileUrl, setProfileUrl] = useState("");
  const [quantity, setQuantity] = useState(1000);
  const [ordering, setOrdering] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.social.services().then((s) => {
      setServices(s);
      const first = s.find((x) => x.platform === "Instagram");
      if (first) setSelectedService(first);
    }).finally(() => setLoading(false));
  }, []);

  const platforms = [...new Set(services.map((s) => s.platform))];
  const platformServices = services.filter((s) => s.platform === activePlatform);

  function selectPlatform(p: string) {
    setActivePlatform(p);
    const first = services.find((s) => s.platform === p);
    if (first) setSelectedService(first);
    setError(""); setSuccess("");
  }

  const price = selectedService ? calcPrice(selectedService, quantity) : 0;

  async function handleOrder() {
    if (!selectedService) return;
    setError(""); setSuccess("");

    if (!profileUrl.trim()) { setError("Enter your profile or post URL"); return; }
    try { new URL(profileUrl); } catch { setError("Enter a valid URL (including https://)"); return; }
    if (quantity < selectedService.minQty || quantity > selectedService.maxQty) {
      setError(`Quantity must be between ${selectedService.minQty.toLocaleString()} and ${selectedService.maxQty.toLocaleString()}`);
      return;
    }

    setOrdering(true);
    try {
      const result = await api.social.order({ serviceId: selectedService.id, profileUrl, quantity });
      setSuccess(
        `Order placed! ${result.qty.toLocaleString()} ${selectedService.label} ordered for ₦${result.price.toLocaleString()}. ` +
        `Delivery: ${result.estimatedDelivery}. New balance: ₦${result.balance.toLocaleString()}.`
      );
      setProfileUrl(""); setQuantity(1000);
      setTimeout(() => setSuccess(""), 12000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOrdering(false);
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
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Social Boost</h1>
        <p className="text-muted-foreground mt-1">
          Buy real followers, likes, and views for your social media accounts
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left: service selector */}
        <div className="xl:col-span-2 space-y-4">
          {/* Platform tabs */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Platform</p>
            <div className="grid grid-cols-2 gap-2">
              {platforms.map((p) => (
                <button key={p} onClick={() => selectPlatform(p)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition border ${
                    activePlatform === p
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}>
                  <span>{PLATFORM_ICONS[p] ?? "📱"}</span>
                  <span className="truncate">{p}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Service types */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Service Type</p>
            <div className="space-y-2">
              {platformServices.map((s) => (
                <button key={s.id} onClick={() => { setSelectedService(s); setError(""); }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition border ${
                    selectedService?.id === s.id
                      ? "bg-primary/10 border-primary text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}>
                  <div className="flex items-center gap-2">
                    {s.type === "followers" || s.type === "subscribers"
                      ? <Users className="w-4 h-4" />
                      : s.type === "likes" ? <Heart className="w-4 h-4" />
                      : <Play className="w-4 h-4" />}
                    <span className="font-medium capitalize">{s.type}</span>
                  </div>
                  <span className="text-xs text-primary font-semibold">
                    ₦{s.pricePerK}/1K
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: order form */}
        <div className="xl:col-span-3">
          <div className="bg-card border border-border rounded-2xl p-6 sticky top-4">
            {selectedService && (
              <div className="flex items-center gap-3 mb-6 pb-5 border-b border-border">
                <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-xl">
                  {PLATFORM_ICONS[selectedService.platform] ?? "📱"}
                </div>
                <div>
                  <p className="font-bold text-foreground">{selectedService.label}</p>
                  <p className="text-sm text-muted-foreground">
                    Min {selectedService.minQty.toLocaleString()} · Max {selectedService.maxQty.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {success && (
                <motion.div key="s" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-start gap-2 bg-green-400/10 border border-green-400/20 text-green-400 rounded-lg px-4 py-3 mb-4 text-sm">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />{success}
                </motion.div>
              )}
              {error && (
                <motion.div key="e" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-4 py-3 mb-4 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-5">
              {/* Profile URL */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Profile / Post URL
                </label>
                <div className="relative">
                  <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={profileUrl} onChange={(e) => setProfileUrl(e.target.value)}
                    placeholder="https://instagram.com/yourprofile"
                    className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition text-sm"
                  />
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {QTY_PRESETS.filter((q) =>
                    !selectedService || (q >= selectedService.minQty && q <= selectedService.maxQty)
                  ).slice(0, 6).map((q) => (
                    <button key={q} onClick={() => setQuantity(q)}
                      className={`py-2 rounded-lg text-sm font-medium transition border ${
                        quantity === q
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      }`}>
                      {q >= 1000 ? `${q / 1000}K` : q}
                    </button>
                  ))}
                </div>
                <input type="number" value={quantity}
                  onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
                  min={selectedService?.minQty ?? 100}
                  max={selectedService?.maxQty ?? 50000}
                  className="w-full bg-muted border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition text-sm"
                  placeholder="Custom quantity"
                />
              </div>

              {/* Price summary */}
              {selectedService && (
                <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total price</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {quantity.toLocaleString()} × ₦{(selectedService.pricePerK / 1000).toFixed(2)}/unit
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-primary">₦{price.toLocaleString()}</p>
                </div>
              )}

              <button onClick={handleOrder} disabled={ordering || !selectedService}
                className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2">
                {ordering
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Placing order…</>
                  : <><Star className="w-4 h-4" /> Place Order — ₦{price.toLocaleString()}</>}
              </button>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {[
                  ["⚡", "Fast delivery", "24–72 hours"],
                  ["🔒", "Safe", "No password needed"],
                  ["✅", "Real accounts", "High retention"],
                ].map(([icon, title, desc]) => (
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
      </div>
    </div>
  );
}
