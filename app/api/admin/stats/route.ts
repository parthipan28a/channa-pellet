import { NextRequest, NextResponse } from "next/server";
import { getAllProducts, getAllOrders, getAllUsers, getNotifications } from "@/lib/store";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin authorization required" }, { status: 403 });
    }

    const [products, orders, users, notifications] = await Promise.all([
      getAllProducts(false),
      getAllOrders(),
      getAllUsers(),
      getNotifications(),
    ]);

    const totalSales = orders
      .filter((o: any) => o.orderStatus !== "Cancelled")
      .reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    const lowStockProducts = products.filter((p: any) => (p.stock ?? 0) <= 15);
    const unreadNotifications = notifications.filter((n: any) => !n.isRead).length;

    return NextResponse.json({
      stats: {
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        totalSales,
        lowStockCount: lowStockProducts.length,
        unreadNotifications,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
