import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/db";

// GET - Fetch leads
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const search = searchParams.get("search");
    const userId = searchParams.get("userId");

    // Build where clause
    const where: Record<string, unknown> = {};

    // Non-admins can only see their own leads
    if (session.user.role !== "ADMIN") {
      where.userId = session.user.id;
    } else if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (search) {
      where.OR = [
        { businessName: { contains: search } },
        { address: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        notes: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        history: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ success: true, data: leads });
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json({ error: "Error al obtener leads" }, { status: 500 });
  }
}

// POST - Create a new lead
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const {
      businessId,
      businessName,
      category,
      address,
      city,
      postalCode,
      phone,
      email,
      website,
      socialMedia,
      hasWebsite,
      hasOldWebsite,
      hasSocialMedia,
      rating,
      reviewCount,
      latitude,
      longitude,
      distance,
      openingHours,
      isOpenNow,
      photos,
      description,
      priceLevel,
      opportunityScore,
      status,
      priority,
      product,
      tags,
      nextAction,
      nextActionDate,
    } = body;

    // Check if lead already exists for this business
    const existingLead = await prisma.lead.findFirst({
      where: {
        businessId,
        userId: session.user.id,
      },
    });

    if (existingLead) {
      return NextResponse.json(
        { error: "Ya tienes este negocio guardado como lead" },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: {
        businessId,
        businessName,
        category,
        address,
        city,
        postalCode,
        phone,
        email,
        website,
        socialMedia: socialMedia ? JSON.stringify(socialMedia) : null,
        hasWebsite: hasWebsite || false,
        hasOldWebsite: hasOldWebsite || false,
        hasSocialMedia: hasSocialMedia || false,
        rating,
        reviewCount,
        latitude,
        longitude,
        distance,
        openingHours: openingHours ? JSON.stringify(openingHours) : null,
        isOpenNow,
        photos: photos ? JSON.stringify(photos) : null,
        description,
        priceLevel,
        opportunityScore: opportunityScore || 0,
        status: status || "TO_CONTACT",
        priority: priority || "MEDIUM",
        product,
        tags: tags ? JSON.stringify(tags) : null,
        nextAction,
        nextActionDate: nextActionDate ? new Date(nextActionDate) : null,
        userId: session.user.id,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: lead });
  } catch (error) {
    console.error("Error creating lead:", error);
    return NextResponse.json({ error: "Error al crear lead" }, { status: 500 });
  }
}
