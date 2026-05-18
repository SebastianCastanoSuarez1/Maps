import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, invitationToken } = body;

    // Validate required fields
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Todos los campos son requeridos" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Ya existe un usuario con este email" },
        { status: 400 }
      );
    }

    // Default role
    let role = "COMERCIAL";

    // Check for invitation token
    if (invitationToken) {
      const invitation = await prisma.invitation.findUnique({
        where: { token: invitationToken },
      });

      if (!invitation) {
        return NextResponse.json(
          { error: "Token de invitación inválido" },
          { status: 400 }
        );
      }

      if (invitation.used) {
        return NextResponse.json(
          { error: "Esta invitación ya ha sido utilizada" },
          { status: 400 }
        );
      }

      if (new Date() > invitation.expiresAt) {
        return NextResponse.json(
          { error: "Esta invitación ha expirado" },
          { status: 400 }
        );
      }

      if (invitation.email !== email) {
        return NextResponse.json(
          { error: "El email no coincide con la invitación" },
          { status: 400 }
        );
      }

      role = invitation.role;

      // Mark invitation as used
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { used: true },
      });
    } else {
      // Check if this is the first user (make them admin)
      const userCount = await prisma.user.count();
      if (userCount === 0) {
        role = "ADMIN";
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    });

    // Create default settings
    await prisma.settings.create({
      data: {
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Error al registrar usuario" },
      { status: 500 }
    );
  }
}
