import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";

  const baseWhere: any = { email: session.user.email };

  let where: any = baseWhere;
  if (q) {
    const isNum = /^\d+$/.test(q);
    where = {
      AND: [
        baseWhere,
        {
          OR: [
            ...(isNum ? [{ orderNumber: Number(q) }] : []),
            { name: { contains: q, mode: "insensitive" } },
            { lastname: { contains: q, mode: "insensitive" } },
            { products: { some: { product: { title: { contains: q, mode: "insensitive" } } } } },
          ],
        },
      ],
    };
  }

  const orders = await prisma.customer_order.findMany({
    where,
    include: {
      products: { include: { product: { select: { id: true, title: true } } } },
    },
    orderBy: { dateTime: "desc" },
  });

  return NextResponse.json({ orders });
}
