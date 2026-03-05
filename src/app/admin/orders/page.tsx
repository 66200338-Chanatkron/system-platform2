"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, CheckCircle2, XCircle, Package, MapPin, CreditCard } from "lucide-react";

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
  customer_name: string | null;
  items: OrderItem[];
};

export default function AdminOrdersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
      return;
    }

    if (!isLoading && user?.role === "admin") {
      fetchOrders();
    }
  }, [user, isLoading, router]);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: Order["status"]) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        // Optimistic update
        setOrders((prev) =>
          prev.map((order) => (order.id === id ? { ...order, status } : order))
        );
      } else {
        alert("Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="p-8 font-medium text-slate-500 text-center animate-pulse">
        Loading orders pipeline...
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "accepted":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "completed":
        return "bg-green-100 text-green-700 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin"
          className="p-2 border border-slate-200 rounded-full hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Order Management</h1>
          <p className="text-slate-500">
             Accept, reject, and fulfill active customer deliveries here.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center p-12 bg-slate-50 rounded-3xl border border-slate-100">
           <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
           <p className="text-lg font-bold text-slate-600">No orders yet</p>
           <p className="text-sm text-slate-400">Waiting for customers to checkout.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col xl:flex-row gap-6 justify-between transition-all hover:shadow-md"
            >
              {/* Order Details Left */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="font-extrabold text-lg text-slate-900">
                    Order #{order.id}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-sm text-slate-400 flex items-center gap-1 font-medium">
                    <Clock className="w-4 h-4" />
                    {new Date(order.created_at).toLocaleString()}
                  </span>
                </div>

                {/* Items */}
                <div className="bg-slate-50 rounded-2xl p-4 mb-4 border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Cart Items</h4>
                  <ul className="flex flex-col gap-2">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between items-center text-sm font-medium text-slate-700">
                         <span>
                           <span className="text-brand font-bold mr-2">{item.quantity}x</span> 
                           {item.name}
                         </span>
                         <span>฿{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>฿{parseFloat(order.total_price).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 text-sm font-medium text-slate-600">
                   <div className="flex items-start gap-2 max-w-sm">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{order.delivery_address}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-slate-400" />
                      <span className="capitalize">{order.payment_method}</span>
                   </div>
                </div>
              </div>

              {/* Action Buttons Right */}
              <div className="flex flex-row xl:flex-col gap-3 shrink-0 xl:w-48 xl:border-l xl:border-slate-100 xl:pl-6 justify-start items-start">
                 <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 hidden xl:block">Update Status</h4>
                 
                 {order.status === "pending" && (
                   <>
                     <button
                       onClick={() => updateStatus(order.id, "accepted")}
                       className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                     >
                       <CheckCircle2 className="w-4 h-4" /> Accept Order
                     </button>
                     <button
                       onClick={() => updateStatus(order.id, "rejected")}
                       className="w-full bg-red-50 text-red-600 hover:bg-red-100 font-bold py-3 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                     >
                       <XCircle className="w-4 h-4" /> Reject
                     </button>
                   </>
                 )}

                 {order.status === "accepted" && (
                     <button
                       onClick={() => updateStatus(order.id, "completed")}
                       className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                     >
                       <CheckCircle2 className="w-4 h-4" /> Mark Completed
                     </button>
                 )}
                 
                 {(order.status === "completed" || order.status === "rejected") && (
                   <div className="w-full py-3 px-4 bg-slate-50 text-slate-500 font-bold text-sm text-center rounded-xl border border-slate-100 cursor-not-allowed hidden xl:block">
                     Archived
                   </div>
                 )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
