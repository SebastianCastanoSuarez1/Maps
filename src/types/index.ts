// User and Auth Types
export type Role = "ADMIN" | "COMERCIAL";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
}

// Lead Types
export type LeadStatus =
  | "TO_CONTACT"
  | "CONTACTED"
  | "IN_CONVERSATION"
  | "PROPOSAL_SENT"
  | "CLIENT"
  | "DISCARDED";

export type Priority = "HIGH" | "MEDIUM" | "LOW";

export type ProductType =
  | "WEB_SAAS"
  | "PHYSICAL_PRODUCT"
  | "MARKETING_SEO"
  | "UNDEFINED";

export interface SocialMedia {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
}

export interface Lead {
  id: string;
  businessId: string;
  businessName: string;
  category: string;
  address: string;
  city?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  website?: string;
  socialMedia?: SocialMedia;
  hasWebsite: boolean;
  hasOldWebsite: boolean;
  hasSocialMedia: boolean;
  rating?: number;
  reviewCount?: number;
  lastReviewDate?: Date;
  latitude: number;
  longitude: number;
  distance?: number;
  openingHours?: OpeningHours;
  isOpenNow?: boolean;
  photos?: string[];
  description?: string;
  priceLevel?: number;
  opportunityScore: number;
  status: LeadStatus;
  priority: Priority;
  product?: ProductType;
  tags?: string[];
  notes?: Note[];
  history?: LeadHistory[];
  userId: string;
  assignedTo?: User;
  nextActionDate?: Date;
  nextAction?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  content: string;
  leadId: string;
  authorId: string;
  authorName: string;
  createdAt: Date;
}

export interface LeadHistory {
  id: string;
  leadId: string;
  fromStatus: LeadStatus;
  toStatus: LeadStatus;
  changedBy: string;
  changedByName: string;
  createdAt: Date;
}

// Business Search Types
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface OpeningHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  categoryTag: string;
  address: string;
  city?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  website?: string;
  socialMedia?: SocialMedia;
  hasWebsite: boolean;
  hasOldWebsite: boolean;
  hasSocialMedia: boolean;
  rating?: number;
  reviewCount?: number;
  lastReviewDate?: Date;
  coordinates: Coordinates;
  distance?: number;
  openingHours?: OpeningHours;
  isOpenNow?: boolean;
  photos?: string[];
  description?: string;
  priceLevel?: number;
  opportunityScore: number;
}

export interface SearchParams {
  coordinates: Coordinates;
  radius: number; // in meters
  categories: string[];
  filters?: SearchFilters;
}

export interface SearchFilters {
  minRating?: number;
  noWebsite?: boolean;
  fewReviews?: boolean;
  maxReviews?: number;
  openNow?: boolean;
  hasPhone?: boolean;
  sortBy?: "distance" | "rating" | "reviews" | "name" | "opportunity";
}

export interface SearchResult {
  businesses: Business[];
  total: number;
  hasMore: boolean;
}

// Business Categories
export interface BusinessCategory {
  id: string;
  name: string;
  icon: string;
  osmTags: string[];
  googleTypes?: string[];
}

// Dashboard Types
export interface DashboardStats {
  totalLeads: number;
  leadsByStatus: Record<LeadStatus, number>;
  leadsByCommercial: { name: string; count: number }[];
  conversionRate: number;
  leadsThisWeek: number;
  leadsThisMonth: number;
  searchesThisWeek: number;
  topCategories: { category: string; count: number }[];
  staleLeads: number;
  activityByDay: { date: string; count: number }[];
}

// Export Types
export interface ExportOptions {
  format: "csv" | "xlsx";
  fields: string[];
  filters?: {
    status?: LeadStatus[];
    userId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    categories?: string[];
    tags?: string[];
  };
}

// Settings Types
export interface UserSettings {
  defaultRadius: number;
  defaultCategories: string[];
  darkMode: boolean;
  emailNotifications: boolean;
}

// Map Provider Types
export interface MapsProvider {
  searchNearby(params: SearchParams): Promise<SearchResult>;
  geocodeAddress(address: string): Promise<Coordinates | null>;
  reverseGeocode(coordinates: Coordinates): Promise<string | null>;
  getBusinessDetails?(id: string): Promise<Business | null>;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
