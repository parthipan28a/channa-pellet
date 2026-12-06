import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, createUserAccount } from "@/lib/store";
import { assertJwtSecretConfigured, hashPassword, signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    assertJwtSecretConfigured();
    const { name, email, password, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Account with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const newUser = await createUserAccount({
      name,
      email,
      phone: phone || "",
      password: hashedPassword,
      role: "user",
    });

    const token = signToken({
      userId: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        userId: newUser._id.toString(),
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
    });

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
