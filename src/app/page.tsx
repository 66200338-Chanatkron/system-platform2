import Image from "next/image";
import { ChevronDown } from "lucide-react";
import BurgerCard from "@/components/BurgerCard";
import pool from "@/lib/db";

export const dynamic = 'force-dynamic';

export default async function Home() {
  
  // Fetch live items from PostgreSQL
  const { rows: menuItems } = await pool.query('SELECT * FROM menu_items ORDER BY id DESC');

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Promotional Banner */}
      <div className="relative w-full h-[240px] md:h-[280px] rounded-[2rem] overflow-hidden bg-slate-600 shadow-md">
        <Image 
          src="https://www.news-medical.net/images/news/ImageForNews_808838_17461258694907356.jpg?auto=format&fit=crop&q=80&w=1200" 
          alt="Banner"
          fill
          className="object-cover opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center p-8 md:p-12">
          <span className="bg-brand text-white text-xs font-bold px-3 py-1 rounded-full w-fit mb-4 shadow-sm">
            Offer of the day
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">Drammie Express</h1>
          <p className="text-slate-200 mb-6 max-w-sm text-sm md:text-base">
            อร่อยไม่ซ้ำ จำสูตรไม่ได้
          </p>
        </div> 
      </div>

      {/* Category Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Our Menu</h2>
          <p className="text-sm text-slate-500">Delicious hand-crafted items made with premium ingredients.</p>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50 cursor-pointer transition-colors w-fit">
          <span>Sort by:</span>
          <span className="font-semibold text-slate-900">Newest</span>
          <ChevronDown className="w-4 h-4 ml-1" />
        </div>
      </div>

      {/* Grid of Items */}
      {menuItems.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-slate-500 font-medium">No items available on the menu yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {menuItems.map((item) => (
            <BurgerCard key={item.id} item={item} />
          ))}
        </div>
      )}
      
      {/* Pagination dummy */}
      <div className="flex items-center justify-center gap-2 mt-8">
        <button className="w-10 h-10 rounded-full flex items-center justify-center border border-slate-200 text-slate-400 hover:bg-slate-50 transition-colors">
          <ChevronDown className="w-4 h-4 rotate-90" />
        </button>
        <button className="w-10 h-10 rounded-full flex items-center justify-center bg-brand text-white font-bold shadow-sm shadow-brand/20">
          1
        </button>
        <button className="w-10 h-10 rounded-full flex items-center justify-center border border-slate-200 text-slate-400 hover:bg-slate-50 transition-colors">
          <ChevronDown className="w-4 h-4 -rotate-90" />
        </button>
      </div>
    </div>
  );
}
