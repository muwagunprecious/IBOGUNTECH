import { NextResponse } from "next/server";
import { db, initDatabase } from "@/lib/db";
import { verifyPassword, setSessionCookie, UserRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    initDatabase();
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = db
      .prepare("SELECT id, email, passwordHash, role, status FROM User WHERE email = ?")
      .get(email) as { id: string; email: string; passwordHash: string; role: string; status: string } | undefined;

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Your account has been suspended. Please contact the University Library." },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const sp = db.prepare("SELECT fullName FROM StudentProfile WHERE userId = ?").get(user.id) as { fullName: string } | undefined;
    const lp = db.prepare("SELECT fullName FROM LibrarianProfile WHERE userId = ?").get(user.id) as { fullName: string } | undefined;

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: sp?.fullName || lp?.fullName || user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
