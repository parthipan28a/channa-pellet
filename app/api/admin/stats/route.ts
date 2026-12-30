import { NextRequest, NextResponse } from "next/server";
import { getAllProducts, getAllOrders, getAllUsers, getNotifications } from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { handleApiError } from "@/lib/api";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdminApi(req);

    const [products, orders, users, notifications] = await Promise.all([
      getAllProducts(false),
      getAllOrders(),
      getAllUsers(),
      getNotifications(),
    ]);

    // Realised revenue: paid online orders (not cancelled) and COD orders
    // that have been paid/marked delivered. Pending COD is not "sales" yet.
    const realisedOrders = orders.filter(
      (o: any) =>
        o.orderStatus !== "Cancelled" &&
        (o.paymentStatus === "completed" ||
          (o.paymentMethod === "cod" && o.orderStatus === "Delivered"))
    );
    const totalSales = realisedOrders.reduce(
      (sum: number, o: any) => sum + (Number(o.total) || 0),
      0
    );

    const pendingPayments = orders.filter(
      (o: any) => o.orderStatus !== "Cancelled" && o.paymentStatus === "pending"
    );

    const lowStockProducts = products.filter(
      (p: any) => (Number(p.stock) || 0) <= LOW_STOCK_THRESHOLD
    );
    const unreadNotifications = notifications.filter((n: any) => !n.isRead).length;

    return NextResponse.json({
      stats: {
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        totalSales,
        paidOrders: realisedOrders.length,
        pendingPaymentsCount: pendingPayments.length,
        pendingPaymentsAmount: pendingPayments.reduce(
          (sum: number, o: any) => sum + (Number(o.total) || 0),
          0
        ),
        lowStockCount: lowStockProducts.length,
        unreadNotifications,
      },
    });
  } catch (error) {
    return handleApiError(error, "admin/stats");
  }
}
