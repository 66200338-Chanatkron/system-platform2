"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock, MapPin, CreditCard, Banknote, QrCode, Receipt, PackageOpen } from "lucide-react";

type OrderItem = {
  id: number;
  name: string;
  price: string;
  quantity: number;
};

type Order = {
  id: number;
  status: "pending" | "accepted" | "rejected" | "completed";
  total_price: string;
  payment_method: string;
  delivery_address: string;
  created_at: string;
  items: OrderItem[];
};

export default function UserOrdersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "past">("all");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (!isLoading && user) {
      fetchUserOrders();
    }
  }, [user, isLoading, router]);

  const fetchUserOrders = async () => {
    try {
      const res = await fetch("/api/orders/me");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to fetch user orders:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="p-8 font-medium text-slate-500 text-center animate-pulse min-h-[50vh] flex items-center justify-center">
        Loading your order history...
      </div>
    );
  }

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Preparing", color: "bg-amber-100 text-amber-700 border-amber-200" };
      case "accepted":
        return { label: "On the Way", color: "bg-blue-100 text-blue-700 border-blue-200" };
      case "completed":
        return { label: "Delivered", color: "bg-green-100 text-green-700 border-green-200" };
      case "rejected":
        return { label: "Cancelled", color: "bg-red-100 text-red-700 border-red-200" };
      default:
        return { label: status, color: "bg-slate-100 text-slate-700 border-slate-200" };
    }
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case "card": return <CreditCard className="w-4 h-4" />;
      case "cash": return <Banknote className="w-4 h-4" />;
      case "promptpay": return <QrCode className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === "active") return order.status === "pending" || order.status === "accepted";
    if (filter === "past") return order.status === "completed" || order.status === "rejected";
    return true; // "all"
  });

  return (
    <div className="max-w-4xl mx-auto pb-10 min-h-[calc(100vh-120px)]">
      {/* Header Profile Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <nav className="flex text-[13px] text-slate-500 mb-2">
            <ol className="flex items-center space-x-2">
              <li><Link href="/" className="hover:text-brand transition-colors">Home</Link></li>
              <li><span className="text-slate-300">/</span></li>
              <li className="text-slate-900 font-medium">My Orders</li>
            </ol>
          </nav>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 flex items-center gap-3">
             <Receipt className="w-8 h-8 text-brand" />
             Order History
          </h1>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl md:w-auto w-full">
           <button 
             onClick={() => setFilter("all")}
             className={`flex-1 md:flex-none px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${filter === 'all' ? 'bg-white shadow-sm text-brand' : 'text-slate-500 hover:text-slate-700'}`}
           >
              All
           </button>
           <button 
             onClick={() => setFilter("active")}
             className={`flex-1 md:flex-none px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${filter === 'active' ? 'bg-white shadow-sm text-brand' : 'text-slate-500 hover:text-slate-700'}`}
           >
              Active
           </button>
           <button 
             onClick={() => setFilter("past")}
             className={`flex-1 md:flex-none px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${filter === 'past' ? 'bg-white shadow-sm text-brand' : 'text-slate-500 hover:text-slate-700'}`}
           >
              Past
           </button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center p-16 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center">
           <PackageOpen className="w-16 h-16 text-slate-200 mb-4" />
           <p className="text-xl font-bold text-slate-800 mb-2">No orders found</p>
           <p className="text-slate-500 mb-8 max-w-sm mx-auto">Looks like you haven't bought anything from FoodieExpress yet. Let's fix that!</p>
           <Link href="/" className="bg-brand text-white font-bold px-8 py-3 rounded-full hover:bg-brand-dark transition-colors shadow-sm">
             Start Ordering
           </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center p-12 bg-slate-50 rounded-[2rem] border border-slate-100 text-slate-500 font-medium">
           No {filter} orders found. Try changing the filter tab above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredOrders.map((order) => {
            const statusUi = getStatusDisplay(order.status);
            
            return (
              <div
                key={order.id}
                className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm transition-all hover:shadow-md hover:border-brand/20"
              >
                {/* Order Meta Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-xl text-slate-900">
                      Order #{order.id}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider ${statusUi.color}`}
                    >
                      {statusUi.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                    <Clock className="w-4 h-4" />
                    {new Date(order.created_at).toLocaleString(undefined, {
                      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'
                    })}
                  </div>
                </div>

                {/* Items Summarized */}
                <div className="mb-6 space-y-3">
                   {order.items.map((item, idx) => (
                     <div key={idx} className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <div className="bg-slate-100 text-slate-600 font-bold text-xs w-6 h-6 flex items-center justify-center rounded border border-slate-200">
                             {item.quantity}x
                           </div>
                           <span className="font-medium text-slate-800 text-sm">{item.name}</span>
                        </div>
                        <span className="font-bold text-slate-700 text-sm">฿{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                     </div>
                   ))}
                </div>

                {/* Order Footer & Delivery Details */}
                <div className="bg-slate-50 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                   <div className="flex flex-col gap-2 flex-1">
                     <div className="flex items-center gap-2 text-sm font-medium text-slate-600 truncate">
                        <MapPin className="w-4 h-4 text-brand shrink-0" />
                        <span className="truncate">{order.delivery_address}</span>
                     </div>
                     <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                        <span className="text-slate-400 shrink-0">{getPaymentIcon(order.payment_method)}</span>
                        <span className="capitalize">{order.payment_method}</span>
                     </div>
                   </div>

                   <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t border-slate-200 pt-4 md:border-0 md:pt-0">
                      <div className="flex flex-col items-end">
                        <span className="text-2xl font-extrabold text-slate-900">฿{parseFloat(order.total_price).toFixed(2)}</span>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total</span>
                      </div>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
