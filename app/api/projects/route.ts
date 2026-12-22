import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await prisma.project.findMany({ include: { tasks: true }, orderBy: { code: 'asc' } }));
}
export async function POST(req: NextRequest) {
  const b = await req.json();
  const p = await prisma.project.create({
    data: { code: b.code, name: b.name, customer: b.customer || '', tasks: { create: (b.tasks || []).filter((t: string) => t.trim()).map((t: string) => ({ name: t })) } },
    include: { tasks: true },
  });
  return NextResponse.json(p, { status: 201 });
}
