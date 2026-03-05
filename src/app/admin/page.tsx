import Link from 'next/link';
import pool from '@/lib/db';
import BackupButton from './BackupButton';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  
  // Fetch some quick stats
  const itemsCheck = await pool.query('SELECT COUNT(*) FROM menu_items');
  const totalItems = parseInt(itemsCheck.rows[0].count);

  const ordersCheck = await pool.query('SELECT COUNT(*) FROM orders');
  const totalOrders = parseInt(ordersCheck.rows[0].count);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
      <p className="text-slate-500 mb-8">Manage your restaurant menu items and view analytics.</p>
      
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl">
          <h3 className="text-slate-500 font-medium text-sm mb-1">Total Menu Items</h3>
          <p className="text-4xl font-bold text-slate-900">{totalItems}</p>
        </div>
        <div className="bg-brand/5 border border-brand/10 p-6 rounded-2xl">
          <h3 className="text-brand/80 font-medium text-sm mb-1">Lifetime Orders</h3>
          <p className="text-4xl font-bold text-brand shadow-brand/10">{totalOrders}</p>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
        <div className="flex gap-4 flex-wrap">
           <Link href="/admin/orders" className="px-6 py-3 bg-brand text-white font-bold rounded-xl hover:bg-brand-dark transition-colors inline-block text-center border-b-4 border-brand-dark/30 active:border-b-0 active:translate-y-1">
             Manage Orders
           </Link>
           <Link href="/admin/menus/new" className="px-6 py-3 bg-white border border-slate-200 text-slate-800 font-bold rounded-xl hover:bg-slate-50 transition-colors inline-block text-center border-b-4 border-slate-300 active:border-b-0 active:translate-y-1">
             + Add Menu Item
           </Link>
           <BackupButton />
           <Link href="/admin/settings" className="px-6 py-3 bg-white border border-slate-200 text-slate-800 font-bold rounded-xl hover:bg-slate-50 transition-colors inline-block text-center border-b-4 border-slate-300 active:border-b-0 active:translate-y-1">
              Store Settings
           </Link>

        </div>
      </div>
    </div>
  );
}
