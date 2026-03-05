"use client"
import Image from 'next/image';
import { Star, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';
import { confirmDelete } from '@/lib/alerts';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export interface BurgerItem {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviews: number;
  image_url: string;
  imageUrl?: string; // Legacy support
}

export default function BurgerCard({ item }: { item: BurgerItem }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  
  const handleAddToCart = () => {
    if (!user) {
      MySwal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'You must be logged in to add items to your cart.',
        confirmButtonColor: '#f97316',
        confirmButtonText: 'Go to Login',
        showCancelButton: true,
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          router.push('/login');
        }
      });
      return;
    }

    addToCart({
      id: parseInt(item.id),
      name: item.name,
      price: typeof item.price === "string" ? parseFloat(item.price) : item.price,
      image_url: item.image_url || item.imageUrl || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd"
    });
  };

  const handleDeleteClick = async () => {
    const result = await confirmDelete(item.name);
    
    if (result.isConfirmed) {
      try {
        const res = await fetch(`/api/admin/menus/${item.id}`, { method: 'DELETE' });
        if (res.ok) {
          window.location.reload();
        } else {
          const data = await res.json();
          alert(`Failed to delete item: ${data.message}`);
        }
      } catch (err) {
        console.error("Deletion error:", err);
      }
    }
  };

  return (
    <div className="group bg-white rounded-3xl p-3 pb-5 flex flex-col shadow-sm border border-slate-100/50 hover:shadow-md transition-all hover:-translate-y-1 relative">
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden mb-4 bg-slate-50">
        <Image 
          src={item.image_url || item.imageUrl || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd"} 
          alt={item.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Admin Delete Button */}
        {user?.role === 'admin' && (
          <button 
            onClick={handleDeleteClick}
            className="absolute top-3 left-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-colors shadow-sm z-10"
            title="Delete Menu Item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        
        {/* Favorite Button */}
        <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors shadow-sm">
          <Heart className="w-4 h-4" />
        </button>

        {/* Rating Badge */}
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-bold text-slate-800">{item.rating}</span>
          <span className="text-[10px] text-slate-500 font-medium">({item.reviews > 100 ? '100+' : item.reviews})</span>
        </div>
      </div>

      {/* Content */}
      <div className="px-2 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-bold text-slate-900 text-[15px] truncate pr-2">{item.name}</h3>
          <span className="font-bold text-brand">฿{typeof item.price === 'string' ? parseFloat(item.price).toFixed(2) : item.price.toFixed(2)}</span>
        </div>
        
        <p className="text-[13px] text-slate-500 leading-relaxed mb-5 line-clamp-2">
          {item.description}
        </p>
        
        {/* Add to Cart Button */}
        <div className="mt-auto">
          <button 
             onClick={handleAddToCart}
             className="w-full bg-slate-50 hover:bg-brand text-slate-700 hover:text-white group/btn flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-[13px] transition-all border border-slate-100 active:scale-95 shadow-sm hover:shadow-brand/20">
            <ShoppingCart className="w-4 h-4 transition-colors" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
