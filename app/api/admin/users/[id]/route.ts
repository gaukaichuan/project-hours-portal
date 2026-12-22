import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getAuthSession } from '@/app/lib/auth';
const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const b = await req.json();
  const data: any = { name: b.name, email: b.email, role: b.role };
  if (b.password) data.password = await bcrypt.hash(b.password, 10);
  
  // ✅ FIX: Use 'employee: { connect/disconnect }' instead of 'employeeId'
  if (b.employeeId) {
    data.employee = { connect: { id: b.employeeId } };
  } else {
    data.employee = { disconnect: true };
  }
  
  const u = await prisma.user.update({ where: { id: params.id }, data, include: { employee: true } });
  
  await prisma.auditLog.create({ 
    data: { 
      userId: (session.user as any).userId || (session.user as any).id, 
      action: 'ADMIN_ACTION', 
      details: `Updated user ${u.email}` 
    } 
  });
  
  return NextResponse.json(u);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  
  if (!session || !session.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  await prisma.user.delete({ where: { id: params.id } });
  
  await prisma.auditLog.create({ 
    data: { 
      userId: (session.user as any).userId || (session.user as any).id, 
      action: 'ADMIN_ACTION', 
      details: `Deleted user ${params.id}` 
    } 
  });
  
  return NextResponse.json({ success: true });
}
