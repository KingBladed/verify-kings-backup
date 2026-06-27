import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, VirtualNumber, Message } from "@/lib/api";
import {
  Phone, Plus, RefreshCw, Copy, CheckCheck, Trash2,
  MessageSquare, Clock, Loader2, X, Wifi, WifiOff
} from "lucide-react";

const PLATFORMS = [
  "WhatsApp", "Telegram", "Google", "TikTok", "Facebook",
  "Instagram", "Twitter", "Discord", "Snapchat", "Microsoft", "Netflix", "Uber"
];
const PRICES: Record<string, number> = {
  WhatsApp: 100, Telegram: 100, Google: 150, TikTok: 150,
  Facebook: 200, Instagram: 200, Twitter: 250, Discord: 150,
  Snapchat: 200, Microsoft: 150, Netflix: 300, Uber: 200,
};
const COUNTRIES = [
  "Nigeria", "United States", "United Kingdom", "Canada",
  "Ghana", "Kenya", "South Africa", "India", "France", "Germany",
];

const POLL_INTERVAL = 6000; // poll every 6 seconds

export default function Numbers() {
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBuy, setShowBuy] = useState(false);
  const [platform, setPlatform] = useState("WhatsApp");
  const [country, setCountry] = useState("Nigeria");
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");
  const [selectedNumber, setSelectedNumber] = useState<VirtualNumber | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const selectedRef = useRef<VirtualNumber | null>(null);

  const fetchNumbers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.numbers.list();
      setNumbers(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNumbers(); }, [fetchNumbers]);

  // Auto-poll for messages when a number is selected and active
  const pollMessages = useCallback(async (num: VirtualNumber, showSpinner = false) => {
    if (showSpinner) setPolling(true);
    try {
      const data = await api.numbers.messages(num.id);
      setMessages(data);
      // Refresh number status too
      const updated = await api.numbers.list();
      setNumbers(updated);
      const updatedNum = updated.find((n) => n.id === num.id);
      if (updatedNum) {
        selectedRef.current = updatedNum;
        setSelectedNumber(updatedNum);
      }
    } catch {
      // silent
    } finally {
      setPolling(false);
    }
  }, []);

  useEffect(() => {
    // Clear existing poll
    if (pollRef.current) clearInterval(pollRef.current);

    if (selectedNumber?.status === "active") {
      // Initial fetch
      setMsgLoading(true);
      api.numbers.messages(selectedNumber.id).then(setMessages).finally(() => setMsgLoading(false));

      selectedRef.current = selectedNumber;
      pollRef.current = setInterval(() => {
        const current = selectedRef.current;
        if (current?.status === "active") {
          pollMessages(current);
        } else {
          if (pollRef.current) clearInterval(pollRef.current);
        }
      }, POLL_INTERVAL);
    } else if (selectedNumber) {
      setMsgLoading(true);
      api.numbers.messages(selectedNumber.id).then(setMessages).finally(() => setMsgLoading(false));
    }

    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [selectedNumber?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function selectNumber(num: VirtualNumber) {
    setSelectedNumber(num);
    setMessages([]);
  }

  async function handleBuy() {
    setBuyError("");
    setBuying(true);
    try {
      const num = await api.numbers.buy(platform, country);
      setNumbers((prev) => [num, ...prev]);
      setShowBuy(false);
      setSelectedNumber(num);
      setMessages([]);
    } catch (e: any) {
      setBuyError(e.message);
    } finally {
      setBuying(false);
    }
  }

  async function handleRelease(id: string) {
    await api.numbers.release(id);
    setNumbers((prev) => prev.map((n) => n.id === id ? { ...n, status: "completed" } : n));
    if (selectedNumber?.id === id) {
      setSelectedNumber((prev) => prev ? { ...prev, status: "completed" } : null);
      if (pollRef.current) clearInterval(pollRef.current);
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  const activeNumbers = numbers.filter((n) => n.status === "active");
  const pastNumbers = numbers.filter((n) => n.status !== "active");

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">My Numbers</h1>
          <p className="text-muted-foreground mt-1">Real virtual numbers for SMS verification</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchNumbers}
            className="p-2.5 rounded-xl border border-border hover:bg-muted transition"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => setShowBuy(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium hover:bg-primary/90 transition"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Buy Number</span>
          </button>
        </div>
      </div>

      {/* Buy modal */}
      <AnimatePresence>
        {showBuy && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
              onClick={() => setShowBuy(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-2xl m-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-foreground">Buy Virtual Number</h2>
                  <button onClick={() => setShowBuy(false)} className="p-1.5 rounded-lg hover:bg-muted transition" aria-label="Close">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {buyError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-4 py-3 mb-4 text-sm"
                  >
                    {buyError}
                  </motion.div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Platform</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PLATFORMS.map((p) => (
                        <button
                          key={p}
                          onClick={() => setPlatform(p)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition border ${
                            platform === p
                              ? "bg-primary text-primary-foreground border-primary"
                              : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Country</label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Cost</span>
                    <span className="text-xl font-bold text-primary">₦{(PRICES[platform] || 100).toLocaleString()}</span>
                  </div>

                  <button
                    onClick={handleBuy}
                    disabled={buying}
                    className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition flex items-center justify-center gap-2"
                  >
                    {buying ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Getting your number…</>
                    ) : (
                      `Buy for ₦${(PRICES[platform] || 100).toLocaleString()}`
                    )}
                  </button>

                  <p className="text-xs text-muted-foreground text-center">
                    Real number · Valid for 20 minutes · OTP auto-received
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Numbers list */}
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)}
            </div>
          ) : numbers.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 bg-card border border-border rounded-2xl"
            >
              <Phone className="w-14 h-14 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-foreground mb-1">No numbers yet</p>
              <p className="text-sm text-muted-foreground mb-5">Buy a real virtual number to start receiving OTPs</p>
              <button
                onClick={() => setShowBuy(true)}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:bg-primary/90 transition"
              >
                <Plus className="w-4 h-4" /> Buy a Number
              </button>
            </motion.div>
          ) : (
            <>
              {activeNumbers.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">Active</p>
                  <div className="space-y-3">
                    {activeNumbers.map((n) => (
                      <NumberCard
                        key={n.id}
                        number={n}
                        selected={selectedNumber?.id === n.id}
                        onSelect={() => selectNumber(n)}
                        onRelease={() => handleRelease(n.id)}
                        onCopy={(t, k) => copyText(t, k)}
                        copied={copied}
                      />
                    ))}
                  </div>
                </div>
              )}
              {pastNumbers.length > 0 && (
                <div className={activeNumbers.length > 0 ? "mt-4" : ""}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">Past</p>
                  <div className="space-y-3">
                    {pastNumbers.map((n) => (
                      <NumberCard
                        key={n.id}
                        number={n}
                        selected={selectedNumber?.id === n.id}
                        onSelect={() => selectNumber(n)}
                        onRelease={() => handleRelease(n.id)}
                        onCopy={(t, k) => copyText(t, k)}
                        copied={copied}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Messages panel */}
        <div className="bg-card border border-border rounded-2xl p-6 h-fit sticky top-4">
          {!selectedNumber ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Select a number to view incoming OTPs</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="font-semibold text-foreground">{selectedNumber.platform} — OTP Inbox</p>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{selectedNumber.number}</p>
                </div>
                <div className="flex items-center gap-2">
                  {selectedNumber.status === "active" && (
                    <>
                      <div className="flex items-center gap-1.5 text-xs text-green-400 bg-green-400/10 px-2.5 py-1 rounded-full">
                        {polling ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Wifi className="w-3 h-3" />
                        )}
                        {polling ? "Checking…" : "Watching"}
                      </div>
                      <button
                        onClick={() => pollMessages(selectedNumber, true)}
                        disabled={polling}
                        className="p-1.5 rounded-lg border border-border hover:bg-muted transition disabled:opacity-50"
                        aria-label="Check now"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-muted-foreground ${polling ? "animate-spin" : ""}`} />
                      </button>
                    </>
                  )}
                  {selectedNumber.status !== "active" && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                      <WifiOff className="w-3 h-3" />
                      {selectedNumber.status}
                    </div>
                  )}
                </div>
              </div>

              {msgLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-border rounded-xl">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {selectedNumber.status === "active" ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {selectedNumber.status === "active" ? "Waiting for OTP…" : "No messages received"}
                  </p>
                  {selectedNumber.status === "active" && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Use the number above on {selectedNumber.platform}. The code will appear here automatically.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {messages.map((m) => (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-muted rounded-xl p-4"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <p className="text-xs text-muted-foreground truncate">{m.from}</p>
                          <p className="text-xs text-muted-foreground flex-shrink-0">
                            {new Date(m.receivedAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <p className="text-sm text-foreground mb-3 leading-relaxed">{m.body}</p>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-background rounded-lg px-4 py-2.5 font-mono text-2xl font-bold text-primary tracking-[0.3em] text-center border border-primary/20">
                            {m.otp}
                          </div>
                          <button
                            onClick={() => copyText(m.otp, m.id)}
                            className="p-2.5 rounded-lg border border-border hover:bg-background transition flex-shrink-0"
                            aria-label="Copy OTP"
                          >
                            {copied === m.id
                              ? <CheckCheck className="w-4 h-4 text-green-400" />
                              : <Copy className="w-4 h-4 text-muted-foreground" />}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function NumberCard({ number, selected, onSelect, onRelease, onCopy, copied }: {
  number: VirtualNumber;
  selected: boolean;
  onSelect: () => void;
  onRelease: (id: string) => void;
  onCopy: (text: string, key: string) => void;
  copied: string | null;
}) {
  const isActive = number.status === "active";
  const expiresIn = isActive
    ? Math.max(0, Math.round((new Date(number.expiresAt).getTime() - Date.now()) / 60000))
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card border rounded-2xl p-4 cursor-pointer transition-all ${
        selected ? "border-primary shadow-lg shadow-primary/10" : "border-border hover:border-primary/40"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isActive ? "bg-green-400/10" : "bg-muted"
        }`}>
          <Phone className={`w-5 h-5 ${isActive ? "text-green-400" : "text-muted-foreground"}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-mono text-sm font-semibold text-foreground truncate">{number.number}</p>
            <button
              onClick={(e) => { e.stopPropagation(); onCopy(number.number, `num-${number.id}`); }}
              className="p-1 rounded hover:bg-muted transition flex-shrink-0"
              aria-label="Copy number"
            >
              {copied === `num-${number.id}`
                ? <CheckCheck className="w-3 h-3 text-green-400" />
                : <Copy className="w-3 h-3 text-muted-foreground" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">{number.platform} · {number.country}</p>
          {isActive && expiresIn !== null && (
            <p className={`text-xs mt-0.5 flex items-center gap-1 ${expiresIn < 5 ? "text-red-400" : "text-primary"}`}>
              <Clock className="w-3 h-3" />
              Expires in {expiresIn} min
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            isActive ? "bg-green-400/10 text-green-400" : "bg-muted text-muted-foreground"
          }`}>
            {number.status}
          </span>
          {isActive && (
            <button
              onClick={(e) => { e.stopPropagation(); onRelease(number.id); }}
              className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition text-muted-foreground"
              aria-label="Release number"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
