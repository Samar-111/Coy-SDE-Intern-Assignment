import { NextResponse } from 'next/server';
import { resetDemo } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    resetDemo();
    return NextResponse.json({
      success: true,
      message: 'Demo state successfully reset to fresh un-swiped state',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reset demo state' },
      { status: 500 }
    );
  }
}
