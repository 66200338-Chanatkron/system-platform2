"use client"
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { MapPin, CreditCard, QrCode, Banknote, ArrowRight, Plus, Minus, CheckCircle2, Trash2, Map as MapIcon } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { useAuth } from '@/components/AuthContext';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

const MapPicker = dynamic(() => import('@/components/MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center text-slate-400 font-medium">Loading map...</div>
});

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const { items, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  
  const [restaurantLocation, setRestaurantLocation] = useState<{address: string, lat: number, lng: number} | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [addressInput, setAddressInput] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/settings/location')
      .then(res => res.json())
      .then(data => {
        if (data && data.lat) {
           setRestaurantLocation(data);
        }
      })
      .catch(err => console.error('Failed to load restaurant location', err));
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      MySwal.fire({
        icon: 'warning',
        title: 'Authentication Required',
        text: 'You must be logged in to place an order.',
        confirmButtonColor: '#f97316',
        confirmButtonText: 'Go to Login'
      }).then(() => {
        router.push('/login');
      });
    }
  }, [user, isLoading, router]);

  const handleGetLocation = () => {
    setGettingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setGettingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setGettingLocation(false);
          alert("Enable location access to use this feature.");
        }
      );
    } else {
      setGettingLocation(false);
      alert("Geolocation is not supported by your browser.");
    }
  };

  const deliveryFee = items.length > 0 ? 2.00 : 0;
  const tax = cartTotal * 0.07; // 7% tax
  const total = cartTotal + deliveryFee + tax;

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setIsSubmitting(true);
    
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          total_price: total,
          payment_method: paymentMethod,
          delivery_address: addressInput.trim() !== '' ? addressInput : (userLocation ? 'Using Map Location' : 'No Address Provided'), 
          delivery_lat: userLocation?.lat || null,
          delivery_lng: userLocation?.lng || null
        })
      });

      if (!res.ok) throw new Error('Order submission failed');
      
      const data = await res.json();
      setOrderId(data.orderId);
      setOrderSuccess(true);
      clearCart();
    } catch (error) {
       console.error(error);
       alert('Failed to place order. Please try again.');
    } finally {
       setIsSubmitting(false);
    }
  };

  const mapSrc = userLocation && restaurantLocation 
    ? `https://maps.google.com/maps?saddr=${restaurantLocation.lat},${restaurantLocation.lng}&daddr=${userLocation.lat},${userLocation.lng}&output=embed`
    : restaurantLocation 
      ? `https://maps.google.com/maps?q=${restaurantLocation.lat},${restaurantLocation.lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`
      : `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15502.835905206972!2d100.56966601428038!3d13.736717142145347!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29eff66bcda61%3A0xc6cb511dcad5cc4d!2sSukhumvit%2C%20Bangkok%2C%20Thailand!5e0!3m2!1sen!2sus!4v1715014838209!5m2!1sen!2sus`;

  if (isLoading || !user) {
    return <div className="min-h-[50vh] flex items-center justify-center font-bold text-slate-400">Loading checkout...</div>;
  }

  return (
    <div className="flex flex-col xl:flex-row gap-8 pb-10 min-h-[calc(100vh-120px)]">
      
      {/* Scrollable Left Side (Checkout Form) */}
      <div className="flex-1 xl:max-w-2xl flex flex-col gap-8">
        
        {orderSuccess ? (
          <div className="bg-white border border-slate-100 rounded-[2rem] p-10 mt-8 text-center shadow-sm flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-8 duration-500">
             <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
               <CheckCircle2 className="w-10 h-10" />
             </div>
             <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Order Confirmed!</h2>
             <p className="text-slate-500 mb-8 max-w-sm">
               Your delicious food is being prepared. It will be delivered to your address shortly.
               <br/><br/>
               Order ID: <span className="font-bold text-slate-900">#{orderId}</span>
             </p>
             <Link href="/orders" className="bg-brand text-white font-bold px-8 py-4 rounded-full hover:bg-brand-dark transition-colors shadow-sm shadow-brand/20">
               Track Order & Return Home
             </Link>
          </div>
        ) : (
          <>
            <div>
          <nav className="flex text-[13px] text-slate-500 mb-2">
            <ol className="flex items-center space-x-2">
              <li><Link href="/" className="hover:text-brand transition-colors">Home</Link></li>
              <li><span className="text-slate-300">/</span></li>
              <li className="text-slate-900 font-medium">Checkout</li>
            </ol>
          </nav>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">Checkout</h1>
        </div>

        {/* Delivery Address */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="bg-brand/10 w-8 h-8 rounded-full flex items-center justify-center">
              <MapPin className="w-4 h-4 text-brand" />
            </span>
            Delivery Address
          </h2>
          <div className="bg-white border border-slate-100 rounded-3xl p-5 flex flex-col gap-5 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{userLocation ? 'Location Pinned' : 'Delivery Details'}</h3>
                  <p className="text-sm text-slate-500 line-clamp-2">
                    {userLocation ? `Lat: ${userLocation.lat.toFixed(4)}, Lng: ${userLocation.lng.toFixed(4)}` : 'Please provide your address and optionally pin your location.'}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleGetLocation}
                disabled={gettingLocation}
                className="text-sm font-bold text-brand px-4 py-2 border border-slate-100 rounded-full hover:bg-slate-50 transition-colors w-full sm:w-auto disabled:opacity-50"
              >
                {gettingLocation ? 'Locating...' : (userLocation ? 'Update Location' : 'Pin My Location')}
              </button>
            </div>
            
             <div className="border-t border-slate-100 pt-5 mt-1">
               <label className="block text-sm font-bold text-slate-700 mb-2">Full Address / Room Number</label>
               <textarea 
                 value={addressInput}
                 onChange={(e) => setAddressInput(e.target.value)}
                 className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-brand focus:border-brand block p-3 outline-none transition-all placeholder:text-slate-400 mb-4"
                 placeholder="Enter your exact delivery address here (e.g. 123 Sukhumvit Road...)"
                 rows={3}
                 required
               />
               
            </div>
          </div>
        </section>

        {/* Payment Method */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="bg-brand/10 w-8 h-8 rounded-full flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-brand" />
            </span>
            Payment Method
          </h2>
          
          <div className="flex flex-col gap-3">
            {/* Credit Card */}
            <div 
              onClick={() => setPaymentMethod('card')}
              className={`border-2 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
                paymentMethod === 'card' ? 'border-brand bg-brand/5 shadow-sm' : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'card' ? 'border-brand' : 'border-slate-300'
                }`}>
                  {paymentMethod === 'card' && <div className="w-2.5 h-2.5 rounded-full bg-brand" />}
                </div>
                <div className="w-10 h-10 bg-slate-50 flex items-center justify-center rounded-xl border border-slate-100">
                  <CreditCard className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Credit / Debit Card</h4>
                  <p className="text-[13px] text-slate-500">Visa ending in 4242</p>
                </div>
              </div>
              {paymentMethod === 'card' && <CheckCircle2 className="w-5 h-5 text-brand hidden sm:block" />}
            </div>

            {/* PromptPay */}
            <div 
              onClick={() => setPaymentMethod('promptpay')}
              className={`border-2 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
                paymentMethod === 'promptpay' ? 'border-brand bg-brand/5 shadow-sm' : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'promptpay' ? 'border-brand' : 'border-slate-300'
                }`}>
                  {paymentMethod === 'promptpay' && <div className="w-2.5 h-2.5 rounded-full bg-brand" />}
                </div>
                <div className="w-10 h-10 bg-slate-50 flex items-center justify-center rounded-xl border border-slate-100">
                  <QrCode className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">PromptPay</h4>
                  <p className="text-[13px] text-slate-500">Scan QR to pay</p>
                </div>
              </div>
              {paymentMethod === 'promptpay' && <CheckCircle2 className="w-5 h-5 text-brand hidden sm:block" />}
            </div>

            {/* Cash */}
            <div 
              onClick={() => setPaymentMethod('cash')}
              className={`border-2 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
                paymentMethod === 'cash' ? 'border-brand bg-brand/5 shadow-sm' : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'cash' ? 'border-brand' : 'border-slate-300'
                }`}>
                  {paymentMethod === 'cash' && <div className="w-2.5 h-2.5 rounded-full bg-brand" />}
                </div>
                <div className="w-10 h-10 bg-slate-50 flex items-center justify-center rounded-xl border border-slate-100">
                  <Banknote className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Cash on Delivery</h4>
                  <p className="text-[13px] text-slate-500">Pay when food arrives</p>
                </div>
              </div>
              {paymentMethod === 'cash' && <CheckCircle2 className="w-5 h-5 text-brand hidden sm:block" />}
            </div>
          </div>
        </section>

        {/* Order Summary */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="bg-brand/10 w-8 h-8 rounded-full flex items-center justify-center">
              <Banknote className="w-4 h-4 text-brand" />
            </span>
            Order Summary
          </h2>
          
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex flex-col">
            {/* Items */}
            {items.length === 0 ? (
               <div className="text-center py-8 text-slate-500 font-medium">
                  Your cart is empty. <Link href="/" className="text-brand hover:underline">Go add some burgers!</Link>
               </div>
            ) : (
              <div className="flex flex-col gap-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-200/50">
                        <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{item.name}</h4>
                        <div className="text-right">
                          <span className="font-bold text-brand">฿{(item.price).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 bg-slate-50 px-2 py-1.5 border border-slate-100 rounded-full">
                       <button 
                         onClick={() => updateQuantity(item.id, item.quantity - 1)}
                         className="w-6 h-6 flex items-center justify-center rounded-full bg-white text-slate-700 shadow-sm hover:text-brand"
                       >
                         {item.quantity <= 1 ? <Trash2 className="w-3 h-3 text-red-500" /> : <Minus className="w-3 h-3" />}
                       </button>
                       <span className="text-[13px] font-bold text-slate-900 w-4 text-center">{item.quantity}</span>
                       <button 
                         onClick={() => updateQuantity(item.id, item.quantity + 1)}
                         className="w-6 h-6 flex items-center justify-center rounded-full bg-white text-slate-700 shadow-sm hover:text-brand"
                       >
                         <Plus className="w-3 h-3" />
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <hr className="border-slate-100 mb-6" />

            {/* Totals */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-700">฿{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-500">Delivery Fee</span>
                <span className="font-medium text-slate-700">฿{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-500">Tax</span>
                <span className="font-medium text-slate-700">฿{tax.toFixed(2)}</span>
              </div>
            </div>

            <hr className="border-slate-100 mb-6" />

            {/* Final Total Output */}
            <div className="flex justify-between items-center mb-8">
              <span className="font-bold text-slate-900 text-lg">Total</span>
              <span className="font-bold text-brand text-2xl">฿{total.toFixed(2)}</span>
            </div>

            <button 
               onClick={handleCheckout}
               disabled={isSubmitting || !userLocation}
               className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 transition-colors shadow-sm shadow-brand/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? 'Processing...' : `Pay ฿${total.toFixed(2)}`}</span>
              {!isSubmitting && <ArrowRight className="w-5 h-5" />}
            </button>
          </div>
        </section>
        </>
      )}
      </div>

      {/* Right Side Sticky Map Area */}
      <div className="hidden xl:block flex-1 h-[calc(100vh-[180px])] sticky top-24">
        <div className="w-full h-full bg-slate-100 rounded-[2rem] overflow-hidden relative border border-slate-200 shadow-inner group p-1">
          <MapPicker 
            lat={userLocation?.lat || 13.7563} 
            lng={userLocation?.lng || 100.5018} 
            onChange={(lat, lng) => setUserLocation({ lat, lng })}
            height="100%"
            restaurantLat={restaurantLocation?.lat}
            restaurantLng={restaurantLocation?.lng}
          />
          
          <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-100 p-4 min-w-[300px] pointer-events-none transition-all z-20">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 tracking-wider mb-2">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-brand" /> RESTAURANT</span>
                <span className="flex items-center gap-1">DROPOFF <MapPin className="w-3 h-3 text-blue-500" /></span>
            </div>
            <div className="flex justify-between items-center mt-2">
                <span className="font-bold text-slate-900 text-sm truncate max-w-[100px]">{restaurantLocation ? 'Current Store' : 'FoodieExpress'}</span>
                <div className="flex flex-col items-center flex-1 px-4 relative">
                   <div className="w-full h-0.5 bg-slate-200 rounded-full"></div>
                   <div className="absolute -top-3 bg-white px-2 py-0.5 text-[10px] font-bold text-brand border border-slate-200 rounded-full shadow-sm">15 min</div>
                </div>
                <span className="font-bold text-slate-900 text-sm">{userLocation ? 'You' : 'Delivery'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
