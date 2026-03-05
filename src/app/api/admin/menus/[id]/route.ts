import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-change-in-production');

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    if (payload.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }
  } catch (err) {
    return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
  }

  let menuId: string | null = null;
  try {
    const { id } = await params;
    menuId = id;
    console.log(`[DELETE MENU] Attempting to delete menu item ID: ${menuId}`);
    
    // Explicitly delete the menu item
    const { rowCount } = await pool.query(
      `DELETE FROM menu_items WHERE id = $1`,
      [parseInt(menuId)]
    );

    console.log(`[DELETE MENU] Row count deleted for ID ${menuId}: ${rowCount}`);

    if (rowCount === 0) {
       return NextResponse.json({ message: 'Menu item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Item deleted successfully' });

  } catch (error: any) {
    console.error(`[DELETE MENU EFFECT] Error deleting menu item ID: ${menuId ?? 'unknown'}`, error);
    return NextResponse.json({ message: error?.message || 'Internal Server Error' }, { status: 500 });
  }
}
