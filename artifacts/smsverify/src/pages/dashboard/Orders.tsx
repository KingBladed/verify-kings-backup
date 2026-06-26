import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, Order } from "@/lib/api";
import { Receipt, Wallet, Phone, Clock, TrendingUp, TrendingDown } from "lucide-react";

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.orders.list().then(setOrders).finally(() => setLoading(false));
  }, []);

  const totalTopup = orders.filter((o) => o.type === "topup").reduce((s, o) => s + o.amount, 0);
  const totalSpent = orders.filter((o) => o.type === "number_purchase").reduce((s, o) => s + o.amount, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Order History</h1>
        <p className="text-muted-foreground mt-1">All your transactions in one place</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Top-ups", value: `₦${totalTopup.toLocaleString()}`, icon: TrendingUp, color: "text-green-400", bg: "bg-green-400/10" },
          { label: "Total Spent", value: `₦${totalSpent.toLocaleString()}`, icon: TrendingDown, color: "text-red-400", bg: "bg-red-400/10" },
          { label: "Transactions", value: orders.length.toString(), icon: Receipt, color: "text-primary", bg: "bg-primary/10" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card border border-border rounded-2xl p-5"
          >
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{loading ? "—" : s.value}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Orders table / list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-card border border-border rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">All Transactions</h2>
        </div>

        {loading ? (
          <div className="divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="px-6 py-4">
                <div className="h-10 bg-muted rounded-xl animate-pulse" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Receipt className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground font-medium">No transactions yet</p>
            <p className="text-sm text-muted-foreground mt-1">Your order history will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {orders.map((order) => (
              <div key={order.id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  order.type === "topup" ? "bg-green-400/10" : "bg-blue-400/10"
                }`}>
                  {order.type === "topup"
                    ? <Wallet className="w-5 h-5 text-green-400" />
                    : <Phone className="w-5 h-5 text-blue-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{order.description}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-semibold ${order.type === "topup" ? "text-green-400" : "text-foreground"}`}>
                    {order.type === "topup" ? "+" : "-"}₦{order.amount.toLocaleString()}
                  </p>
                  <span className="text-xs bg-green-400/10 text-green-400 px-2 py-0.5 rounded-full">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
