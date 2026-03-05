import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import { Parser } from 'json2csv';
import AdmZip from 'adm-zip';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const verified = await jwtVerify(
      token,
      new TextEncoder().encode(JWT_SECRET)
    );
    
    const user = verified.payload as { role: string };
    
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch all relevant data
    const tables = ['users', 'menu_items', 'orders', 'order_items'];
    const zip = new AdmZip();

    for (const table of tables) {
      const result = await pool.query(`SELECT * FROM ${table}`);
      const data = result.rows;
      
      if (data.length > 0) {
        const json2csvParser = new Parser();
        const csv = json2csvParser.parse(data);
        zip.addFile(`${table}.csv`, Buffer.from(csv, 'utf8'));
      } else {
        // Create an empty CSV if no data
        zip.addFile(`${table}.csv`, Buffer.from('', 'utf8'));
      }
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `foodie_express_backup_${timestamp}.zip`;
    const zipBuffer = zip.toBuffer();

    return new Response(zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Backup error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
