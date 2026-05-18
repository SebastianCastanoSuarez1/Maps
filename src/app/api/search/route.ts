import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { searchNearby, geocodeAddress } from "@/lib/maps-provider";
import type { SearchParams } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { coordinates, address, radius, categories, filters } = body;

    // Get coordinates from address if not provided
    let searchCoords = coordinates;
    if (!searchCoords && address) {
      searchCoords = await geocodeAddress(address);
      if (!searchCoords) {
        return NextResponse.json(
          { error: "No se pudo encontrar la dirección" },
          { status: 400 }
        );
      }
    }

    if (!searchCoords) {
      return NextResponse.json(
        { error: "Se requiere una ubicación para buscar" },
        { status: 400 }
      );
    }

    const searchParams: SearchParams = {
      coordinates: searchCoords,
      radius: radius || 5000,
      categories: categories || [],
      filters: filters || {},
    };

    const results = await searchNearby(searchParams);

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Error al buscar negocios" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    // Geocode an address
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get("address");

    if (!address) {
      return NextResponse.json(
        { error: "Se requiere una dirección" },
        { status: 400 }
      );
    }

    const coords = await geocodeAddress(address);

    if (!coords) {
      return NextResponse.json(
        { error: "No se pudo encontrar la dirección" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: coords,
    });
  } catch (error) {
    console.error("Geocode error:", error);
    return NextResponse.json(
      { error: "Error al geocodificar" },
      { status: 500 }
    );
  }
}
