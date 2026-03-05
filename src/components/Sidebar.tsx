"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Tag, 
  Menu as MenuIcon, /* Burger Icon */
  Pizza,
  Fish,
  CupSoda,
  IceCream,
  User,
  ClipboardList,
  Settings
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    { name: 'Menu', icon: MenuIcon, href: '/' }, 
    { name: 'My Orders', icon: ClipboardList, href: '/orders' },
  ];

  const accountItems: {name: string, icon: any, href: string}[] = [];

  if (user) {
    accountItems.push({ name: 'Profile', icon: User, href: '#' });
  }

  if (user?.role === 'admin') {
    accountItems.push({ name: 'Admin', icon: Settings, href: '/admin' });
  }

  return (
    <aside className="fixed left-0 top-0 z-50 h-screen w-64 bg-background-main border-r border-slate-100 flex flex-col pt-6 pb-8 overflow-y-auto hidden md:flex">
      {/* Logo */}
      <div className="px-8 pb-8 flex items-center gap-2">
        <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-bold text-lg">D</div>
        <span className="text-xl font-bold tracking-tight text-slate-900">Drammie Express</span>
      </div>

      {/* Menu Section */}
      <div className="px-4 mb-8">
        <h3 className="px-4 text-xs font-semibold text-slate-400 tracking-wider uppercase mb-3">Menu</h3>
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.name === 'Menu' && pathname === '/');
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-brand text-white shadow-sm shadow-brand/20' 
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Account Section */}
      {accountItems.length > 0 && (
        <div className="px-4 mb-auto">
          <h3 className="px-4 text-xs font-semibold text-slate-400 tracking-wider uppercase mb-3">Account</h3>
          <nav className="flex flex-col gap-1">
            {accountItems.map((item) => (
              <Link 
                key={item.name} 
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <item.icon className="w-5 h-5 text-slate-400" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

    </aside>
  );
}
