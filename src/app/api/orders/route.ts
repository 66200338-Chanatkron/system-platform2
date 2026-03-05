import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-change-in-production');

export async function POST(req: Request) {
  const client = await pool.connect();

  try {
    const { items, total_price, payment_method, delivery_address, delivery_lat, delivery_lng } = await req.json();

    if (!items || items.length === 0 || !total_price || !delivery_address) {
      return NextResponse.json({ message: 'Missing order details' }, { status: 400 });
    }

    // Require user authentication
    let userId = null;
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized. Please log in to place an order.' }, { status: 401 });
    }

    try {
      const { payload } = await jose.jwtVerify(token, JWT_SECRET);
      userId = payload.id;
    } catch (e) {
      return NextResponse.json({ message: 'Invalid or expired authentication token.' }, { status: 401 });
    }

    if (!userId) {
       return NextResponse.json({ message: 'User ID not found in token.' }, { status: 401 });
    }

    await client.query('BEGIN');

    // Insert Order
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total_price, payment_method, delivery_address, delivery_lat, delivery_lng, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING id;`,
      [userId, parseFloat(total_price), payment_method, delivery_address, delivery_lat, delivery_lng]
    );
    const orderId = orderRes.rows[0].id;

    // Insert Items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, name, price, quantity)
         VALUES ($1, $2, $3, $4);`,
        [orderId, item.name, parseFloat(item.price), parseInt(item.quantity)]
      );
    }

    await client.query('COMMIT');
    
    return NextResponse.json({ success: true, orderId, message: 'Order Placed Successfully!' }, { status: 201 });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Checkout error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  } finally {
    client.release();
  }
}
