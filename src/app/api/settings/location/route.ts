import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-change-in-production');

export async function GET() {
  try {
    const { rows } = await pool.query('SELECT address, lat, lng FROM restaurant_settings ORDER BY id DESC LIMIT 1');
    if (rows.length === 0) {
      return NextResponse.json({ message: 'No settings found' }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Error fetching location settings:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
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

    const { address, lat, lng } = await req.json();

    if (!address || lat === undefined || lng === undefined) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const { rows } = await pool.query(
      `INSERT INTO restaurant_settings (address, lat, lng) 
       VALUES ($1, $2, $3) 
       RETURNING address, lat, lng`,
      [address, parseFloat(lat), parseFloat(lng)]
    );

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Error updating location settings:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
