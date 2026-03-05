"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthContext';
import { useRouter } from 'next/navigation';
import { MapPin, Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center text-slate-400 font-medium">Loading Interactive Map...</div>
});

export default function StoreSettings() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }

    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings/location');
        if (res.ok) {
          const data = await res.json();
          setAddress(data.address || '');
          setLat(data.lat || '');
          setLng(data.lng || '');
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading && user?.role === 'admin') {
      fetchSettings();
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/settings/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          address, 
          lat: parseFloat(lat), 
          lng: parseFloat(lng) 
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to save settings');
      }

      setSuccess('Store location updated successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || authLoading) {
    return <div className="p-8 font-medium text-slate-500 text-center">Loading settings...</div>;
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin" className="p-2 border border-slate-200 rounded-full hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Store Settings</h1>
          <p className="text-slate-500">Configure your restaurant's physical address and map coordinates.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3 mb-6">
           <div className="w-10 h-10 bg-brand/10 text-brand rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5" />
           </div>
           <h2 className="text-lg font-bold text-slate-900">Delivery Origin Location</h2>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl border border-red-100">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 text-sm font-medium rounded-xl border border-green-100">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Address</label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-brand focus:border-brand block p-3 outline-none transition-all placeholder:text-slate-400"
              placeholder="123 Food Street, District, City 10110"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Latitude</label>
              <input
                type="number"
                readOnly
                value={lat}
                className="w-full bg-slate-100 border border-slate-200 text-slate-500 text-sm rounded-xl block p-3 outline-none cursor-not-allowed"
                placeholder="Select on map..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Longitude</label>
              <input
                type="number"
                readOnly
                value={lng}
                className="w-full bg-slate-100 border border-slate-200 text-slate-500 text-sm rounded-xl block p-3 outline-none cursor-not-allowed"
                placeholder="Select on map..."
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-slate-700 mb-1.5">Pinpoint Location on Map</label>
             <MapPicker 
               lat={parseFloat(lat) || 13.7563} 
               lng={parseFloat(lng) || 100.5018} 
               onChange={(newLat, newLng) => {
                 setLat(newLat.toString());
                 setLng(newLng.toString());
               }} 
             />
             <p className="text-xs text-slate-500 mt-2 font-medium flex items-center gap-1">
                <MapPin className="w-3 h-3 text-brand" />
                Click anywhere on the map to drop the restaurant pin.
             </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full flex items-center justify-center gap-2 text-white bg-brand hover:bg-brand-dark focus:ring-4 focus:outline-none focus:ring-brand/30 font-bold rounded-xl text-sm px-5 py-3.5 text-center transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {saving ? (
               <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
             ) : (
               <>
                 <Save className="w-4 h-4" />
                 Save Location Settings
               </>
             )}
          </button>
        </form>
      </div>
    </div>
  );
}
