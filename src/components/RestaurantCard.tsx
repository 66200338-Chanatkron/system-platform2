import Image from 'next/image';
import { Star, Heart, Clock } from 'lucide-react';

export interface RestaurantItem {
  id: string;
  name: string;
  categories: string[];
  deliveryFee: number;
  deliveryTime: string; // e.g., "20-30 min"
  rating: number;
  priceLevel: number; // 1-4 (฿ to ฿฿฿฿)
  imageUrl: string;
  promotion?: string; // e.g., "20% OFF", "BOGO Free"
}

export default function RestaurantCard({ item }: { item: RestaurantItem }) {
  return (
    <div className="group bg-white rounded-3xl pb-5 flex flex-col shadow-sm border border-slate-100/50 hover:shadow-md transition-all hover:-translate-y-1 overflow-hidden">
      {/* Image Container */}
      <div className="relative aspect-[16/9] w-full bg-slate-50">
        <Image 
          src={item.imageUrl} 
          alt={item.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Promotion Badge */}
        {item.promotion && (
          <div className="absolute top-4 left-4 bg-brand text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {item.promotion}
          </div>
        )}

        {/* Favorite Button */}
        <button className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors shadow-sm">
          <Heart className="w-4 h-4" />
        </button>

        {/* Delivery Time Badge */}
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm text-slate-700">
          <Clock className="w-3.5 h-3.5" />
          <span className="textxs font-bold">{item.deliveryTime}</span>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pt-4 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-bold text-slate-900 text-lg truncate pr-2">{item.name}</h3>
          <div className="flex items-center gap-1 bg-green-50 text-green-700 px-1.5 py-0.5 rounded-lg">
            <span className="text-xs font-bold">{item.rating}</span>
            <Star className="w-3 h-3 fill-green-700" />
          </div>
        </div>
        
        <p className="text-[13px] text-slate-500 mb-4 pb-4 border-b border-slate-100">
          {item.categories.join(' • ')}
        </p>
        
        {/* Footer/Details */}
        <div className="mt-auto flex items-center justify-between text-[13px]">
          <span className="font-medium text-slate-700">
            {item.deliveryFee === 0 ? <span className="text-green-600">Free Delivery</span> : `฿${item.deliveryFee.toFixed(2)} Delivery`}
          </span>
          <span className="text-slate-400 font-medium tracking-widest">
            {Array(item.priceLevel).fill('฿').join('')}
          </span>
        </div>
      </div>
    </div>
  );
}
