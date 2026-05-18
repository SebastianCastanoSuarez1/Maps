import type {
  MapsProvider,
  SearchParams,
  SearchResult,
  Coordinates,
  Business,
  SocialMedia,
  OpeningHours,
} from "@/types";
import { BUSINESS_CATEGORIES, getCategoryByOsmTag } from "./categories";
import { calculateOpportunityScore } from "./opportunity-score";

const OVERPASS_API = "https://overpass-api.de/api/interpreter";
const NOMINATIM_API = "https://nominatim.openstreetmap.org";

interface OSMElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OSMElement[];
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    house_number?: string;
    city?: string;
    town?: string;
    village?: string;
    postcode?: string;
    country?: string;
  };
}

export class OSMProvider implements MapsProvider {
  private buildOverpassQuery(params: SearchParams): string {
    const { coordinates, radius, categories } = params;

    // Build tag filters from selected categories
    const tagFilters: string[] = [];

    for (const categoryId of categories) {
      const category = BUSINESS_CATEGORIES.find((c) => c.id === categoryId);
      if (category) {
        for (const tag of category.osmTags) {
          if (tag.endsWith("=*")) {
            // Wildcard tag (e.g., "shop=*")
            const key = tag.split("=")[0];
            tagFilters.push(`["${key}"]`);
          } else {
            // Specific tag (e.g., "amenity=restaurant")
            const [key, value] = tag.split("=");
            tagFilters.push(`["${key}"="${value}"]`);
          }
        }
      }
    }

    // If no categories selected or custom search, search for common business types
    if (tagFilters.length === 0) {
      tagFilters.push('["shop"]');
      tagFilters.push('["amenity"~"restaurant|cafe|bar|pharmacy|clinic"]');
      tagFilters.push('["healthcare"]');
      tagFilters.push('["craft"]');
    }

    // Build the query with union of all tag filters
    const lat = coordinates.lat;
    const lng = coordinates.lng;
    const radiusMeters = radius;

    // Create separate queries for each tag filter and union them
    const nodeQueries = tagFilters.map((filter) => `node${filter}(around:${radiusMeters},${lat},${lng});`).join("\n");
    const wayQueries = tagFilters.map((filter) => `way${filter}(around:${radiusMeters},${lat},${lng});`).join("\n");

    const query = `
      [out:json][timeout:30];
      (
        ${nodeQueries}
        ${wayQueries}
      );
      out center body;
    `;

    return query;
  }

  async searchNearby(params: SearchParams): Promise<SearchResult> {
    try {
      const query = this.buildOverpassQuery(params);

      const response = await fetch(OVERPASS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!response.ok) {
        throw new Error(`Overpass API error: ${response.status}`);
      }

      const data: OverpassResponse = await response.json();

      // Process results
      let businesses = data.elements
        .filter((el) => el.tags?.name) // Only include named places
        .map((el) => this.elementToBusiness(el, params.coordinates))
        .filter((b): b is Business => b !== null);

      // Apply filters
      if (params.filters) {
        businesses = this.applyFilters(businesses, params.filters);
      }

      // Sort results
      const sortBy = params.filters?.sortBy || "distance";
      businesses = this.sortBusinesses(businesses, sortBy);

      // Limit to 50 results
      const limited = businesses.slice(0, 50);

      return {
        businesses: limited,
        total: businesses.length,
        hasMore: businesses.length > 50,
      };
    } catch (error) {
      console.error("OSM search error:", error);
      return {
        businesses: [],
        total: 0,
        hasMore: false,
      };
    }
  }

  private elementToBusiness(element: OSMElement, origin: Coordinates): Business | null {
    const tags = element.tags || {};
    const lat = element.lat || element.center?.lat;
    const lon = element.lon || element.center?.lon;

    if (!lat || !lon || !tags.name) {
      return null;
    }

    // Determine category
    let category = "Negocio";
    let categoryTag = "";

    for (const [key, value] of Object.entries(tags)) {
      if (["amenity", "shop", "healthcare", "leisure", "craft", "tourism", "sport"].includes(key)) {
        categoryTag = `${key}=${value}`;
        const cat = getCategoryByOsmTag(categoryTag);
        if (cat) {
          category = cat.name;
        } else {
          // Use the value as category name
          category = this.formatCategory(value);
        }
        break;
      }
    }

    // Build address
    const addressParts: string[] = [];
    if (tags["addr:street"]) {
      addressParts.push(tags["addr:street"]);
      if (tags["addr:housenumber"]) {
        addressParts[addressParts.length - 1] += ` ${tags["addr:housenumber"]}`;
      }
    }

    const address = addressParts.length > 0 ? addressParts.join(", ") : "Dirección no disponible";
    const city = tags["addr:city"] || tags["addr:town"] || tags["addr:village"];
    const postalCode = tags["addr:postcode"];

    // Check for website
    const website = tags.website || tags.url || tags["contact:website"];
    const hasWebsite = !!website;
    const hasOldWebsite = hasWebsite && !website?.startsWith("https://");

    // Social media
    const socialMedia: SocialMedia = {};
    if (tags["contact:instagram"] || tags.instagram) {
      socialMedia.instagram = tags["contact:instagram"] || tags.instagram;
    }
    if (tags["contact:facebook"] || tags.facebook) {
      socialMedia.facebook = tags["contact:facebook"] || tags.facebook;
    }
    if (tags["contact:tiktok"]) {
      socialMedia.tiktok = tags["contact:tiktok"];
    }
    if (tags["contact:linkedin"]) {
      socialMedia.linkedin = tags["contact:linkedin"];
    }

    const hasSocialMedia = Object.keys(socialMedia).length > 0;

    // Phone
    const phone = tags.phone || tags["contact:phone"];

    // Email
    const email = tags.email || tags["contact:email"];

    // Opening hours
    let openingHours: OpeningHours | undefined;
    let isOpenNow: boolean | undefined;

    if (tags.opening_hours) {
      openingHours = this.parseOpeningHours(tags.opening_hours);
      isOpenNow = this.checkIfOpen(tags.opening_hours);
    }

    // Calculate distance
    const distance = this.calculateDistance(origin, { lat, lng: lon });

    // Description
    const description = tags.description || tags.note;

    // Create business object
    const business: Business = {
      id: `osm-${element.type}-${element.id}`,
      name: tags.name,
      category,
      categoryTag,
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
      rating: undefined, // OSM doesn't have ratings
      reviewCount: undefined,
      lastReviewDate: undefined,
      coordinates: { lat, lng: lon },
      distance,
      openingHours,
      isOpenNow,
      photos: [],
      description,
      priceLevel: undefined,
      opportunityScore: 0,
    };

    // Calculate opportunity score
    const scoreResult = calculateOpportunityScore(business);
    business.opportunityScore = scoreResult.total;

    return business;
  }

  private formatCategory(value: string): string {
    // Convert snake_case to Title Case
    return value
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  private calculateDistance(from: Coordinates, to: Coordinates): number {
    const R = 6371e3; // Earth's radius in meters
    const phi1 = (from.lat * Math.PI) / 180;
    const phi2 = (to.lat * Math.PI) / 180;
    const deltaPhi = ((to.lat - from.lat) * Math.PI) / 180;
    const deltaLambda = ((to.lng - from.lng) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  private parseOpeningHours(hoursString: string): OpeningHours {
    // Simple parsing - full implementation would use opening_hours library
    const hours: OpeningHours = {};
    // For now, just store the raw string
    // In a full implementation, parse according to OSM opening_hours spec
    return {
      monday: hoursString,
      tuesday: hoursString,
      wednesday: hoursString,
      thursday: hoursString,
      friday: hoursString,
      saturday: hoursString,
      sunday: hoursString,
    };
  }

  private checkIfOpen(hoursString: string): boolean {
    // Simplified check - a full implementation would properly parse the hours
    const now = new Date();
    const hour = now.getHours();

    // Simple heuristic: most businesses are open 9-21
    if (hoursString.toLowerCase().includes("24/7")) {
      return true;
    }

    return hour >= 9 && hour < 21;
  }

  private applyFilters(businesses: Business[], filters: SearchParams["filters"]): Business[] {
    if (!filters) return businesses;

    let result = [...businesses];

    if (filters.minRating !== undefined) {
      result = result.filter((b) => b.rating === undefined || b.rating >= filters.minRating!);
    }

    if (filters.noWebsite) {
      result = result.filter((b) => !b.hasWebsite);
    }

    if (filters.fewReviews && filters.maxReviews !== undefined) {
      result = result.filter(
        (b) => b.reviewCount === undefined || b.reviewCount < filters.maxReviews!
      );
    }

    if (filters.openNow) {
      result = result.filter((b) => b.isOpenNow);
    }

    if (filters.hasPhone) {
      result = result.filter((b) => !!b.phone);
    }

    return result;
  }

  private sortBusinesses(
    businesses: Business[],
    sortBy: NonNullable<SearchParams["filters"]>["sortBy"]
  ): Business[] {
    const sorted = [...businesses];

    switch (sortBy) {
      case "distance":
        return sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      case "rating":
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case "reviews":
        return sorted.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "opportunity":
        return sorted.sort((a, b) => b.opportunityScore - a.opportunityScore);
      default:
        return sorted;
    }
  }

  async geocodeAddress(address: string): Promise<Coordinates | null> {
    try {
      const response = await fetch(
        `${NOMINATIM_API}/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        {
          headers: {
            "User-Agent": "LocalLeads/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Nominatim error: ${response.status}`);
      }

      const results: NominatimResult[] = await response.json();

      if (results.length === 0) {
        return null;
      }

      return {
        lat: parseFloat(results[0].lat),
        lng: parseFloat(results[0].lon),
      };
    } catch (error) {
      console.error("Geocoding error:", error);
      return null;
    }
  }

  async reverseGeocode(coordinates: Coordinates): Promise<string | null> {
    try {
      const response = await fetch(
        `${NOMINATIM_API}/reverse?format=json&lat=${coordinates.lat}&lon=${coordinates.lng}`,
        {
          headers: {
            "User-Agent": "LocalLeads/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Nominatim error: ${response.status}`);
      }

      const result: NominatimResult = await response.json();

      return result.display_name || null;
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return null;
    }
  }

  async getBusinessDetails(id: string): Promise<Business | null> {
    // OSM doesn't have detailed business info like Google
    // Would need to query the specific element
    return null;
  }
}
