import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

// GET all menu items
export async function GET() {
  try {
    const { rows } = await pool.query('SELECT * FROM menu_items ORDER BY id DESC');
    return NextResponse.json({ success: true, data: rows }, { status: 200 });
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST new menu item (Protected Admin Route)
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Verify admin role
    try {
      const verified = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET));
      if (verified.payload.role !== 'admin') {
         return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } catch {
       return NextResponse.json({ error: 'Invalid Token' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, price, rating, reviews, image_url } = body;

    const query = `
      INSERT INTO menu_items (name, description, price, rating, reviews, image_url) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING *
    `;
    const values = [name, description, price, rating || 0, reviews || 0, image_url];
    
    const { rows } = await pool.query(query, values);
    return NextResponse.json({ success: true, data: rows[0] }, { status: 201 });

  } catch (error) {
    console.error('Error creating menu item:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
