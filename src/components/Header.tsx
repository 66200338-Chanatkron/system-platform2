"use client";

import { Search, MapPin, User as UserIcon, LogOut, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";

export default function Header() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-100 h-[72px] flex items-center justify-between px-6 lg:px-8">
      {/* Left side Search */}
      <div className="flex-1 max-w-lg hidden md:flex">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="search"
            className="block w-full p-2.5 pl-10 text-sm text-slate-900 bg-slate-50 border-none rounded-full focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all placeholder:text-slate-400"
            placeholder="Search for food, drinks, etc."
          />
        </div>
      </div>

      {/* Center Space Reserved */}
      <div className="flex items-center gap-6 xl:gap-10 mx-auto justify-center flex-1">
      </div>

      {/* Right side Actions */}
      <div className="flex items-center gap-3 lg:gap-5 justify-end flex-1">
        
        {/* Dynamic Cart Icon */}
        <Link href="/checkout" className="relative p-2 text-slate-500 hover:text-brand transition-colors flex items-center justify-center mr-1">
          <ShoppingCart className="w-6 h-6" />
          {itemCount > 0 && (
            <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white ring-2 ring-white">
              {itemCount}
            </span>
          )}
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-2 px-4 py-2 border border-slate-100 rounded-full">
               <div className="w-6 h-6 rounded-full bg-brand/10 flex items-center justify-center text-brand">
                 <UserIcon className="w-3 h-3" />
               </div>
               <span className="text-sm font-bold text-slate-700">{user.username}</span>
             </div>
             <button 
               onClick={logout}
               className="inline-flex items-center justify-center p-2.5 text-slate-500 bg-slate-50 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"
               title="Log out"
             >
               <LogOut className="w-4 h-4" />
             </button>
          </div>
        ) : (
          <>
            <Link href="/login" className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors">
              Log In
            </Link>
            <Link href="/signup" className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-brand rounded-full hover:bg-brand-dark transition-colors shadow-sm shadow-brand/20">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
