import { NextResponse } from "next/server";
import prisma from "@/utils/db";
// ⬇️ ganti baris ini:
import { getServerSession } from "next-auth/next";
// ⬇️ tambahkan: ambil authOptions yang sudah kamu definisikan
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { z } from "zod";

const UpdateSchema = z.object({
  status: z.enum(["PENDING","PROCESSING","SHIPPED","DELIVERED","CANCELED"]),
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const order = await prisma.customer_order.findUnique({
    where: { id },
    include: { products: { include: { product: true } } },
  });

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  // ⬇️ pakai authOptions
  const session = await getServerSession(authOptions);
  const role = (session as any)?.user?.role ?? "user";
  if (role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = params.id;
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Bad Request" }, { status: 400 });

  const updated = await prisma.customer_order.update({
    where: { id },
    data: { status: parsed.data.status as any },
  });

  return NextResponse.json({ ok: true, order: updated });
}
