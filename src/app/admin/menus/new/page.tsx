"use client"
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddMenuPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image_url: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          rating: 0,
          reviews: 0
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to add menu item');
      }

      router.push('/admin');
      router.refresh();
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Add New Menu Item</h1>
      <p className="text-slate-500 mb-8">Fill out the details below to add a new delicious item to your menu.</p>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-4 rounded-xl mb-6 border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Item Name *</label>
            <input 
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              type="text" 
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-brand focus:ring-1 focus:ring-brand text-slate-900"
              placeholder="e.g. Double Cheese Burst"
            />
          </div>
          
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Price (฿) *</label>
            <input 
              required
              name="price"
              value={formData.price}
              onChange={handleChange}
              type="number" 
              step="0.01"
              min="0"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-brand focus:ring-1 focus:ring-brand text-slate-900"
              placeholder="0.00"
            />
          </div>



          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Image URL (Unsplash Supported) *</label>
            <input 
              required
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              type="url" 
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-brand focus:ring-1 focus:ring-brand text-slate-900"
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-brand focus:ring-1 focus:ring-brand text-slate-900 resize-none"
              placeholder="Describe the item's ingredients and flavor..."
            ></textarea>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex gap-4">
           <button 
             type="submit" 
             disabled={loading}
             className="px-8 py-3.5 bg-brand text-white font-bold rounded-xl hover:bg-brand-dark transition-colors disabled:opacity-50"
           >
             {loading ? 'Saving...' : 'Save Menu Item'}
           </button>
           <button 
             type="button"
             onClick={() => router.back()}
             className="px-8 py-3.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
           >
             Cancel
           </button>
        </div>
      </form>
    </div>
  );
}
