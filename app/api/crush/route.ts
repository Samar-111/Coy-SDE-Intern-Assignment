import { NextRequest, NextResponse } from 'next/server';
import { getCrushes, addCrush, removeCrush } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const crushes = getCrushes();
    return NextResponse.json(
      { success: true, count: crushes.length, crushes },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch crushes' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, contact, type } = body;

    if (!contact || !contact.trim()) {
      return NextResponse.json(
        { success: false, error: 'Phone number or email is required' },
        { status: 400 }
      );
    }

    const result = addCrush(name || 'Secret Crush', contact, type === 'email' ? 'email' : 'phone');
    return NextResponse.json(
      { success: true, crush: result.crush },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add crush' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Crush ID is required' },
        { status: 400 }
      );
    }

    removeCrush(id);
    return NextResponse.json(
      { success: true, message: 'Crush removed successfully' },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to remove crush' },
      { status: 500 }
    );
  }
}
