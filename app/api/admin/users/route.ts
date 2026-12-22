import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getAuthSession } from '@/app/lib/auth';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAuthSession();
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json(await prisma.user.findMany({ include: { employee: true }, orderBy: { createdAt: 'desc' } }));
}

export async function POST(req: NextRequest) {
  const session = await getAuthSession();
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const b = await req.json();
  const hashed = await bcrypt.hash(b.password, 10);
  
  // ✅ FIX: Use 'employee: { connect: ... }' instead of 'employeeId'
  const u = await prisma.user.create({
    data: { 
      name: b.name, 
      email: b.email, 
      password: hashed, 
      role: b.role, 
      employee: b.employeeId ? { connect: { id: b.employeeId } } : undefined 
    },
    include: { employee: true },
  });
  
  await prisma.auditLog.create({ data: { userId: (session.user as any).userId || (session.user as any).id, action: 'ADMIN_ACTION', details: `Created user ${u.email}` } });
  return NextResponse.json(u, { status: 201 });
}
