import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  try {
    const verified = await jwtVerify(
      token,
      new TextEncoder().encode(JWT_SECRET)
    );
    
    return NextResponse.json({ 
      authenticated: true, 
      user: verified.payload 
    }, { status: 200 });
  } catch (error) {
    // Token is invalid/expired
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
