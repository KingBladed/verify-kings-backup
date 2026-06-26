import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api, VirtualNumber, Order } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Phone, Wallet, Receipt, ArrowRight, TrendingUp, CheckCircle2, Clock } from "lucide-react";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4 }
  }),
};

export default function Overview() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.wallet.get(),
      api.numbers.list(),
      api.orders.list(),
    ]).then(([w, n, o]) => {
      setBalance(w.balance);
      setNumbers(n);
      setOrders(o);
    }).finally(() => setLoading(false));
  }, []);

  const activeNumbers = numbers.filter((n) => n.status === "active");
  const totalSpent = orders.filter((o) => o.type === "number_purchase").reduce((s, o) => s + o.amount, 0);

  const stats = [
    {
      label: "Wallet Balance",
      value: balance !== null ? `₦${balance.toLocaleString()}` : "—",
      sub: "Available funds",
      icon: Wallet,
      color: "text-primary",
      bg: "bg-primary/10",
      link: "/dashboard/wallet",
    },
    {
      label: "Active Numbers",
      value: activeNumbers.length.toString(),
      sub: `${numbers.length} total purchased`,
      icon: Phone,
      color: "text-green-400",
      bg: "bg-green-400/10",
      link: "/dashboard/numbers",
    },
    {
      label: "Total Spent",
      value: `₦${totalSpent.toLocaleString()}`,
      sub: `${orders.filter(o => o.type === "number_purchase").length} numbers bought`,
      icon: TrendingUp,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      link: "/dashboard/orders",
    },
    {
      label: "Total Orders",
      value: orders.length.toString(),
      sub: "All transactions",
      icon: Receipt,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
      link: "/dashboard/orders",
    },
  ];

  return (
    <div>
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Welcome back, {user?.name?.split(" ")[0]} 👑
        </h1>
        <p className="text-muted-foreground mt-1">Here's your account overview</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            initial="hidden"
            animate="show"
            variants={cardVariants}
          >
            <Link
              to={stat.link}
              className="block bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="text-2xl font-bold text-foreground">
                {loading ? <span className="inline-block w-16 h-7 bg-muted rounded animate-pulse" /> : stat.value}
              </p>
              <p className="text-sm font-medium text-foreground mt-0.5">{stat.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active numbers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-card border border-border rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-foreground">Active Numbers</h2>
            <Link to="/dashboard/numbers" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-14 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : activeNumbers.length === 0 ? (
            <div className="text-center py-8">
              <Phone className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No active numbers</p>
              <Link to="/dashboard/numbers" className="mt-3 inline-block text-sm text-primary hover:underline">
                Buy a number →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeNumbers.slice(0, 4).map((n) => (
                <div key={n.id} className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                  <div className="w-8 h-8 bg-green-400/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{n.number}</p>
                    <p className="text-xs text-muted-foreground">{n.platform} · {n.country}</p>
                  </div>
                  <span className="text-xs bg-green-400/10 text-green-400 px-2 py-0.5 rounded-full">Active</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          className="bg-card border border-border rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-foreground">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    o.type === "topup" ? "bg-primary/10" : "bg-blue-400/10"
                  }`}>
                    {o.type === "topup"
                      ? <Wallet className="w-4 h-4 text-primary" />
                      : <Phone className="w-4 h-4 text-blue-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{o.description}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-sm font-medium ${o.type === "topup" ? "text-green-400" : "text-foreground"}`}>
                    {o.type === "topup" ? "+" : "-"}₦{o.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
