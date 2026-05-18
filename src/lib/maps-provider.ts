import type { MapsProvider, SearchParams, SearchResult, Coordinates, Business } from "@/types";
import { OSMProvider } from "./osm-provider";
// import { GoogleMapsProvider } from "./google-provider"; // Uncomment when using Google

/**
 * Maps Provider Abstraction Layer
 *
 * This module provides a unified interface for searching businesses using either:
 * - OpenStreetMap (Overpass API + Nominatim) - FREE, no API key required
 * - Google Maps (Places API + Geocoding API) - PAID, requires API key
 *
 * To switch providers, set the environment variable:
 * - MAPS_PROVIDER=osm (default) - Uses OpenStreetMap
 * - MAPS_PROVIDER=google - Uses Google Maps (requires GOOGLE_MAPS_API_KEY)
 *
 * In development, OSM is used by default (no API key needed).
 * In production, you can switch to Google Maps for better data quality.
 */

export type ProviderType = "osm" | "google";

const PROVIDER_TYPE: ProviderType =
  (process.env.NEXT_PUBLIC_MAPS_PROVIDER as ProviderType) || "osm";

let providerInstance: MapsProvider | null = null;

export function getProvider(): MapsProvider {
  if (providerInstance) {
    return providerInstance;
  }

  if (PROVIDER_TYPE === "google") {
    // Check for Google API key
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.warn("Google Maps API key not found, falling back to OSM");
      providerInstance = new OSMProvider();
    } else {
      // providerInstance = new GoogleMapsProvider(apiKey);
      // For now, fall back to OSM
      console.warn("Google provider not yet implemented, using OSM");
      providerInstance = new OSMProvider();
    }
  } else {
    providerInstance = new OSMProvider();
  }

  return providerInstance;
}

// Re-export the interface methods for convenience
export async function searchNearby(params: SearchParams): Promise<SearchResult> {
  return getProvider().searchNearby(params);
}

export async function geocodeAddress(address: string): Promise<Coordinates | null> {
  return getProvider().geocodeAddress(address);
}

export async function reverseGeocode(coordinates: Coordinates): Promise<string | null> {
  return getProvider().reverseGeocode(coordinates);
}

export async function getBusinessDetails(id: string): Promise<Business | null> {
  const provider = getProvider();
  if (provider.getBusinessDetails) {
    return provider.getBusinessDetails(id);
  }
  return null;
}

// Export types for external use
export type { MapsProvider, SearchParams, SearchResult, Coordinates, Business };
