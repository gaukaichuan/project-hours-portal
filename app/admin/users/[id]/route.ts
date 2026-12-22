import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getAuthSession } from '@/app/lib/auth';
const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  
  // ✅ FIX: Check session AND session.user
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const b = await req.json();
  const data: any = { name: b.name, email: b.email, role: b.role, employeeId: b.employeeId || null };
  if (b.password) data.password = await bcrypt.hash(b.password, 10);
  
  const u = await prisma.user.update({ where: { id: params.id }, data, include: { employee: true } });
  
  // ✅ Now TypeScript knows session.user exists
  await prisma.auditLog.create({ 
    data: { 
      userId: session.user.id, 
      action: 'ADMIN_ACTION', 
      details: `Updated user ${u.email}` 
    } 
  });
  
  return NextResponse.json(u);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  
  // ✅ FIX: Check session AND session.user
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  await prisma.user.delete({ where: { id: params.id } });
  
  await prisma.auditLog.create({ 
    data: { 
      userId: session.user.id, 
      action: 'ADMIN_ACTION', 
      details: `Deleted user ${params.id}` 
    } 
  });
  
  return NextResponse.json({ success: true });
}
