import { NextRequest, NextResponse } from "next/server";
import { getAllOrders, getUserOrders, createNewOrder } from "@/lib/store";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const orders =
      user.role === "admin"
        ? await getAllOrders()
        : await getUserOrders(user.userId, user.email);

    return NextResponse.json({ orders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    const body = await req.json();
    const customer = body?.customer;

    if (
      !customer ||
      !customer.name?.trim() ||
      !customer.email?.trim() ||
      !customer.phone?.trim() ||
      !customer.address?.trim() ||
      !customer.city?.trim() ||
      !customer.state?.trim() ||
      !customer.pincode?.trim() ||
      !Array.isArray(body.products) ||
      body.products.length === 0
    ) {
      return NextResponse.json(
        { error: "Please provide valid customer shipping details and at least one product." },
        { status: 400 }
      );
    }

    const order = await createNewOrder({
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode.trim(),
        notes: customer.notes?.trim() || "",
      },
      products: body.products,
      paymentMethod: body.paymentMethod === "online" ? "online" : "cod",
      user: user?.userId || null,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: any) {
    const isClientErr =
      error?.message?.includes("Insufficient stock") ||
      error?.message?.includes("Product not found") ||
      error?.message?.includes("valid product");
    return NextResponse.json(
      { error: error.message || "Failed to place order" },
      { status: isClientErr ? 400 : 500 }
    );
  }
}
