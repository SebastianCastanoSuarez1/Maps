import type { BusinessCategory } from "@/types";

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  {
    id: "physiotherapy",
    name: "Fisioterapia / Clínicas",
    icon: "🏥",
    osmTags: ["healthcare=physiotherapist", "amenity=clinic", "healthcare=clinic"],
    googleTypes: ["physiotherapist", "health"],
  },
  {
    id: "hairdresser",
    name: "Peluquerías / Estética",
    icon: "💇",
    osmTags: ["shop=hairdresser", "shop=beauty"],
    googleTypes: ["hair_care", "beauty_salon"],
  },
  {
    id: "restaurant",
    name: "Restaurantes / Bares / Cafés",
    icon: "🍽️",
    osmTags: ["amenity=restaurant", "amenity=bar", "amenity=cafe", "amenity=fast_food"],
    googleTypes: ["restaurant", "bar", "cafe"],
  },
  {
    id: "gym",
    name: "Gimnasios / Fitness",
    icon: "💪",
    osmTags: ["leisure=fitness_centre", "sport=fitness", "leisure=sports_centre"],
    googleTypes: ["gym", "fitness_center"],
  },
  {
    id: "martial_arts",
    name: "Artes Marciales / Deportes",
    icon: "🥊",
    osmTags: ["sport=martial_arts", "leisure=sports_centre", "sport=*"],
    googleTypes: ["gym"],
  },
  {
    id: "dentist",
    name: "Dentistas",
    icon: "🦷",
    osmTags: ["healthcare=dentist", "amenity=dentist"],
    googleTypes: ["dentist"],
  },
  {
    id: "optician",
    name: "Ópticas",
    icon: "👁️",
    osmTags: ["shop=optician"],
    googleTypes: ["optician"],
  },
  {
    id: "spa",
    name: "Centros de belleza / Spas",
    icon: "💅",
    osmTags: ["shop=beauty", "leisure=spa", "shop=massage"],
    googleTypes: ["spa", "beauty_salon"],
  },
  {
    id: "veterinary",
    name: "Veterinarios / Tiendas mascotas",
    icon: "🐾",
    osmTags: ["amenity=veterinary", "shop=pet"],
    googleTypes: ["veterinary_care", "pet_store"],
  },
  {
    id: "shop",
    name: "Tiendas / Comercio local",
    icon: "🏪",
    osmTags: ["shop=convenience", "shop=supermarket", "shop=clothes", "shop=*"],
    googleTypes: ["store", "shopping_mall"],
  },
  {
    id: "repair",
    name: "Talleres / Servicios técnicos",
    icon: "🔧",
    osmTags: ["shop=car_repair", "craft=*", "shop=electronics_repair"],
    googleTypes: ["car_repair", "electrician"],
  },
  {
    id: "academy",
    name: "Academias / Formación",
    icon: "📚",
    osmTags: ["amenity=school", "amenity=language_school", "amenity=driving_school"],
    googleTypes: ["school", "university"],
  },
  {
    id: "hotel",
    name: "Hoteles / Alojamientos",
    icon: "🏨",
    osmTags: ["tourism=hotel", "tourism=guest_house", "tourism=hostel"],
    googleTypes: ["lodging", "hotel"],
  },
  {
    id: "pharmacy",
    name: "Farmacias / Parafarmacias",
    icon: "💊",
    osmTags: ["amenity=pharmacy"],
    googleTypes: ["pharmacy"],
  },
];

export const RADIUS_OPTIONS = [
  { value: 500, label: "500 m" },
  { value: 1000, label: "1 km" },
  { value: 2000, label: "2 km" },
  { value: 5000, label: "5 km" },
  { value: 10000, label: "10 km" },
  { value: 20000, label: "20 km" },
];

export const LEAD_STATUSES = [
  { value: "TO_CONTACT", label: "Por contactar", icon: "📋", color: "bg-slate-500" },
  { value: "CONTACTED", label: "Contactado", icon: "📞", color: "bg-blue-500" },
  { value: "IN_CONVERSATION", label: "En conversación", icon: "💬", color: "bg-yellow-500" },
  { value: "PROPOSAL_SENT", label: "Propuesta enviada", icon: "🤝", color: "bg-purple-500" },
  { value: "CLIENT", label: "Cliente", icon: "✅", color: "bg-green-500" },
  { value: "DISCARDED", label: "Descartado", icon: "❌", color: "bg-red-500" },
] as const;

export const PRIORITIES = [
  { value: "HIGH", label: "Alta", color: "bg-red-500" },
  { value: "MEDIUM", label: "Media", color: "bg-yellow-500" },
  { value: "LOW", label: "Baja", color: "bg-green-500" },
] as const;

export const PRODUCT_TYPES = [
  { value: "WEB_SAAS", label: "Web / SaaS" },
  { value: "PHYSICAL_PRODUCT", label: "Producto físico" },
  { value: "MARKETING_SEO", label: "Marketing / SEO" },
  { value: "UNDEFINED", label: "No definido" },
] as const;

export function getCategoryByOsmTag(tag: string): BusinessCategory | undefined {
  return BUSINESS_CATEGORIES.find((cat) =>
    cat.osmTags.some((t) => {
      if (t.endsWith("=*")) {
        const key = t.split("=")[0];
        return tag.startsWith(key + "=");
      }
      return t === tag;
    })
  );
}

export function getCategoryById(id: string): BusinessCategory | undefined {
  return BUSINESS_CATEGORIES.find((cat) => cat.id === id);
}
