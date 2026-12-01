import { NextResponse } from "next/server";
import { getAllProducts, getAllOrders, getAllUsers } from "@/lib/store";

export async function GET() {
  try {
    const [products, orders, users] = await Promise.all([
      getAllProducts(false),
      getAllOrders(),
      getAllUsers(),
    ]);

    const totalSales = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);

    return NextResponse.json({
      stats: {
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        totalSales,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
