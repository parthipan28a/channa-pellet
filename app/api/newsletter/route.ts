import { NextRequest, NextResponse } from "next/server";
import { subscribeNewsletter } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    await subscribeNewsletter(email);
    return NextResponse.json({ success: true, message: "Subscribed successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
