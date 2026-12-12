import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, hashPassword } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);
    const librarians = await prisma.user.findMany({
      where: { role: { in: ["LIBRARIAN", "ADMIN"] } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        librarianProfile: true,
      },
    });
    return NextResponse.json({ librarians });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch librarians." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const staffId = typeof body.staffId === "string" ? body.staffId.trim().toUpperCase() : "";
    const department = typeof body.department === "string" ? body.department.trim() : "University Library";
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;

    if (!email || !password || !fullName || !staffId) {
      return NextResponse.json({ error: "All required librarian fields must be provided." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "LIBRARIAN",
        status: "ACTIVE",
        librarianProfile: {
          create: { fullName, staffId, department, phone },
        },
      },
      include: { librarianProfile: true },
    });

    await prisma.activityLog.create({
      data: {
        actorId: admin.id,
        action: "LIBRARIAN_CREATED",
        entityType: "User",
        entityId: created.id,
        details: `Created librarian account for ${fullName} (${staffId})`,
      },
    });

    return NextResponse.json({ librarian: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to create librarian." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const body = await req.json();
    const userId = typeof body.userId === "string" ? body.userId : "";
    const status = typeof body.status === "string" ? body.status : "";

    if (!userId || !["ACTIVE", "SUSPENDED"].includes(status)) {
      return NextResponse.json({ error: "Valid userId and status required." }, { status: 400 });
    }

    if (userId === admin.id) {
      return NextResponse.json({ error: "You cannot suspend your own administrator account." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update librarian status." }, { status: 500 });
  }
}
