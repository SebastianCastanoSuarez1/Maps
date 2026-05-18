import type { Business } from "@/types";

export interface OpportunityBreakdown {
  total: number;
  factors: {
    name: string;
    points: number;
    reason: string;
  }[];
  level: "LOW" | "MEDIUM" | "HIGH";
  color: string;
  badge: string;
}

export function calculateOpportunityScore(business: Partial<Business>): OpportunityBreakdown {
  const factors: OpportunityBreakdown["factors"] = [];
  let total = 0;

  // No website or bad website → +30 pts (opportunity for web/SaaS sales)
  if (!business.hasWebsite) {
    factors.push({
      name: "Sin sitio web",
      points: 30,
      reason: "Oportunidad para vender web/SaaS",
    });
    total += 30;
  } else if (business.hasOldWebsite) {
    factors.push({
      name: "Web anticuada",
      points: 20,
      reason: "Oportunidad para rediseño web",
    });
    total += 20;
  }

  // Few reviews (<10) → +20 pts (marketing opportunity)
  if (business.reviewCount !== undefined && business.reviewCount < 10) {
    factors.push({
      name: "Pocas reseñas",
      points: 20,
      reason: "Oportunidad para marketing/SEO",
    });
    total += 20;
  }

  // No social media → +15 pts (marketing opportunity)
  if (!business.hasSocialMedia) {
    factors.push({
      name: "Sin redes sociales",
      points: 15,
      reason: "Oportunidad para gestión de RRSS",
    });
    total += 15;
  }

  // Good rating (>4) → +10 pts (healthy business, can pay)
  if (business.rating !== undefined && business.rating >= 4) {
    factors.push({
      name: "Buena puntuación",
      points: 10,
      reason: "Negocio sano, puede pagar",
    });
    total += 10;
  }

  // Many reviews (>50) → +5 pts (established business)
  if (business.reviewCount !== undefined && business.reviewCount > 50) {
    factors.push({
      name: "Negocio establecido",
      points: 5,
      reason: "Muchas reseñas indican estabilidad",
    });
    total += 5;
  }

  // Has phone → +5 pts (easy to contact)
  if (business.phone) {
    factors.push({
      name: "Tiene teléfono",
      points: 5,
      reason: "Fácil de contactar",
    });
    total += 5;
  }

  // Determine level
  let level: OpportunityBreakdown["level"];
  let color: string;
  let badge: string;

  if (total >= 50) {
    level = "HIGH";
    color = "text-green-600 bg-green-100";
    badge = "🟢";
  } else if (total >= 25) {
    level = "MEDIUM";
    color = "text-yellow-600 bg-yellow-100";
    badge = "🟡";
  } else {
    level = "LOW";
    color = "text-red-600 bg-red-100";
    badge = "🔴";
  }

  return {
    total: Math.min(total, 100),
    factors,
    level,
    color,
    badge,
  };
}

export function getOpportunityBadge(score: number): { level: string; color: string; badge: string } {
  if (score >= 50) {
    return { level: "Alta", color: "text-green-600 bg-green-100", badge: "🟢" };
  } else if (score >= 25) {
    return { level: "Media", color: "text-yellow-600 bg-yellow-100", badge: "🟡" };
  } else {
    return { level: "Baja", color: "text-red-600 bg-red-100", badge: "🔴" };
  }
}
