import { NextRequest, NextResponse } from "next/server";
import { getAllOrders, createNewOrder } from "@/lib/store";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    const body = await req.json();

    if (!body.customer || !body.products || body.products.length === 0) {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }

    const order = await createNewOrder({
      ...body,
      user: user?.userId || null,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
