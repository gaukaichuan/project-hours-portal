import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

// 1. GET: Fetches disciplines for the dropdown (Exactly like /api/orders)
export async function GET() {
  const disciplines = await prisma.discipline.findMany({ 
    orderBy: { title: 'asc' } 
  });
  return NextResponse.json(disciplines);
}

// 2. POST: Creates default disciplines (Run this ONCE to populate the table)
export async function POST() {
  const defaults = [
    { title: 'Engineering', code: 'ENG', leaderName: 'System' },
    { title: 'Design', code: 'DES', leaderName: 'System' },
    { title: 'Project Management', code: 'PMO', leaderName: 'System' },
    { title: 'Quality Assurance', code: 'QA', leaderName: 'System' },
  ];
  
  for (const d of defaults) {
    await prisma.discipline.upsert({
      where: { code: d.code },
      update: {},
      create: d,
    });
  }
  return NextResponse.json({ success: true, message: 'Default disciplines created!' });
}
