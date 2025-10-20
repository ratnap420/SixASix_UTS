import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { z } from "zod";

const UpdateSchema = z.object({
  status: z.enum(["PENDING","PROCESSING","SHIPPED","DELIVERED","CANCELED"]),
});

// === GET (detail) ===
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = params.id;
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const order = await prisma.customer_order.findFirst({
    where: { id, email: session.user.email },
    include: { products: { include: { product: true } } },
  });

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}

// === PATCH (update status) ===
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = params.id;
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Bad Request" }, { status: 400 });

  const updated = await prisma.customer_order.update({
    where: { id, email: session.user.email } as any,
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true, order: updated });
}
