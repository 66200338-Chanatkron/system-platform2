import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import Link from 'next/link';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) {
    redirect('/login');
  }

  try {
    const verified = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET));
    
    // Check if the user is indeed an admin
    if (verified.payload.role !== 'admin') {
      redirect('/'); // Regular users shouldn't see this
    }

  } catch (error) {
    // Invalid or expired token
    redirect('/login');
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Admin Subnav */}
      <nav className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="font-bold text-slate-900 px-4 py-2 border-r border-slate-100">
           Dashboard Access
        </div>
        <Link href="/admin" className="text-sm font-semibold text-brand hover:underline px-4 py-2">
          Management System
        </Link>
        <Link href="/admin/menus/new" className="text-sm font-semibold text-slate-600 hover:text-brand transition-colors px-4 py-2">
          Add New Menu
        </Link>
        <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-brand transition-colors px-4 py-2 ml-auto">
          View Storefront →
        </Link>
      </nav>

      {/* Render Admin specific page */}
      <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-slate-100 min-h-[500px]">
         {children}
      </div>
    </div>
  );
}
