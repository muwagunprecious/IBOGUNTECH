import { NextResponse } from "next/server";
import { db, initDatabase, newId, withTransaction } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    initDatabase();
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const matricNumber = typeof body.matricNumber === "string" ? body.matricNumber.trim().toUpperCase() : "";
    const department = typeof body.department === "string" ? body.department.trim() : "";
    const faculty = typeof body.faculty === "string" ? body.faculty.trim() : "";
    const level = typeof body.level === "string" ? body.level.trim() : "100 Level";
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;

    if (!email || !password || !fullName || !matricNumber || !department || !faculty) {
      return NextResponse.json({ error: "All required student registration fields must be provided." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }

    if (db.prepare("SELECT id FROM User WHERE email = ?").get(email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    if (db.prepare("SELECT id FROM StudentProfile WHERE matricNumber = ?").get(matricNumber)) {
      return NextResponse.json({ error: "This matriculation number is already registered." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const userId = newId();

    withTransaction(() => {
      db.prepare(`INSERT INTO User (id, email, passwordHash, role, status) VALUES (?, ?, ?, 'STUDENT', 'ACTIVE')`).run(
        userId,
        email,
        passwordHash
      );
      db.prepare(
        `INSERT INTO StudentProfile (id, userId, fullName, matricNumber, department, faculty, level, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(newId(), userId, fullName, matricNumber, department, faculty, level, phone);
      db.prepare(
        `INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, 'SUCCESS', '/student/catalogue')`
      ).run(
        newId(),
        userId,
        "Welcome to OOU Digital Library",
        `Welcome, ${fullName}. Your student library account is active.`
      );
    });

    await setSessionCookie({ userId, email, role: "STUDENT" });

    return NextResponse.json(
      { user: { id: userId, email, role: "STUDENT", name: fullName } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
