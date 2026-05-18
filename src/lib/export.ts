import * as XLSX from "xlsx";
import type { Lead, ExportOptions } from "@/types";

export function generateCSV(leads: Lead[]): string {
  const headers = [
    "Nombre",
    "Categoría",
    "Dirección",
    "Ciudad",
    "Código Postal",
    "Teléfono",
    "Email",
    "Sitio Web",
    "Instagram",
    "Facebook",
    "Tiene Web",
    "Puntuación",
    "Num. Reseñas",
    "Score Oportunidad",
    "Estado",
    "Prioridad",
    "Producto",
    "Tags",
    "Asignado a",
    "Próxima Acción",
    "Fecha Próxima Acción",
    "Creado",
    "Actualizado",
  ];

  const rows = leads.map((lead) => {
    const socialMedia =
      typeof lead.socialMedia === "string"
        ? JSON.parse(lead.socialMedia || "{}")
        : lead.socialMedia || {};

    return [
      lead.businessName,
      lead.category,
      lead.address,
      lead.city || "",
      lead.postalCode || "",
      lead.phone || "",
      lead.email || "",
      lead.website || "",
      socialMedia.instagram || "",
      socialMedia.facebook || "",
      lead.hasWebsite ? "Sí" : "No",
      lead.rating?.toString() || "",
      lead.reviewCount?.toString() || "",
      lead.opportunityScore.toString(),
      getStatusLabel(lead.status),
      getPriorityLabel(lead.priority),
      getProductLabel(lead.product),
      (Array.isArray(lead.tags) ? lead.tags : JSON.parse(lead.tags || "[]")).join(", "),
      lead.assignedTo?.name || "",
      lead.nextAction || "",
      lead.nextActionDate ? new Date(lead.nextActionDate).toLocaleDateString("es-ES") : "",
      new Date(lead.createdAt).toLocaleDateString("es-ES"),
      new Date(lead.updatedAt).toLocaleDateString("es-ES"),
    ];
  });

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  return csvContent;
}

export function generateXLSX(leads: Lead[]): ArrayBuffer {
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Business Data
  const businessData = leads.map((lead) => {
    const socialMedia =
      typeof lead.socialMedia === "string"
        ? JSON.parse(lead.socialMedia || "{}")
        : lead.socialMedia || {};

    return {
      Nombre: lead.businessName,
      Categoría: lead.category,
      Dirección: lead.address,
      Ciudad: lead.city || "",
      "Código Postal": lead.postalCode || "",
      Teléfono: lead.phone || "",
      Email: lead.email || "",
      "Sitio Web": lead.website || "",
      Instagram: socialMedia.instagram || "",
      Facebook: socialMedia.facebook || "",
      "Tiene Web": lead.hasWebsite ? "Sí" : "No",
      Puntuación: lead.rating || "",
      "Num. Reseñas": lead.reviewCount || "",
      "Score Oportunidad": lead.opportunityScore,
      Estado: getStatusLabel(lead.status),
      Prioridad: getPriorityLabel(lead.priority),
      Producto: getProductLabel(lead.product),
      Tags: (Array.isArray(lead.tags) ? lead.tags : JSON.parse(lead.tags || "[]")).join(", "),
      "Asignado a": lead.assignedTo?.name || "",
      "Próxima Acción": lead.nextAction || "",
      "Fecha Próxima Acción": lead.nextActionDate
        ? new Date(lead.nextActionDate).toLocaleDateString("es-ES")
        : "",
      Creado: new Date(lead.createdAt).toLocaleDateString("es-ES"),
      Actualizado: new Date(lead.updatedAt).toLocaleDateString("es-ES"),
    };
  });

  const sheet1 = XLSX.utils.json_to_sheet(businessData);
  XLSX.utils.book_append_sheet(workbook, sheet1, "Datos de Negocios");

  // Sheet 2: Notes and History
  const historyData: {
    "ID Lead": string;
    Nombre: string;
    Tipo: string;
    Contenido: string;
    Autor: string;
    Fecha: string;
  }[] = [];

  for (const lead of leads) {
    // Add notes
    if (lead.notes) {
      for (const note of lead.notes) {
        historyData.push({
          "ID Lead": lead.id,
          Nombre: lead.businessName,
          Tipo: "Nota",
          Contenido: note.content,
          Autor: note.authorName,
          Fecha: new Date(note.createdAt).toLocaleDateString("es-ES"),
        });
      }
    }

    // Add history
    if (lead.history) {
      for (const h of lead.history) {
        historyData.push({
          "ID Lead": lead.id,
          Nombre: lead.businessName,
          Tipo: "Cambio de Estado",
          Contenido: `${getStatusLabel(h.fromStatus)} → ${getStatusLabel(h.toStatus)}`,
          Autor: h.changedByName,
          Fecha: new Date(h.createdAt).toLocaleDateString("es-ES"),
        });
      }
    }
  }

  if (historyData.length > 0) {
    const sheet2 = XLSX.utils.json_to_sheet(historyData);
    XLSX.utils.book_append_sheet(workbook, sheet2, "Historial y Notas");
  }

  // Generate buffer
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return buffer;
}

function getStatusLabel(status?: string): string {
  const labels: Record<string, string> = {
    TO_CONTACT: "Por contactar",
    CONTACTED: "Contactado",
    IN_CONVERSATION: "En conversación",
    PROPOSAL_SENT: "Propuesta enviada",
    CLIENT: "Cliente",
    DISCARDED: "Descartado",
  };
  return labels[status || ""] || status || "";
}

function getPriorityLabel(priority?: string): string {
  const labels: Record<string, string> = {
    HIGH: "Alta",
    MEDIUM: "Media",
    LOW: "Baja",
  };
  return labels[priority || ""] || priority || "";
}

function getProductLabel(product?: string | null): string {
  const labels: Record<string, string> = {
    WEB_SAAS: "Web / SaaS",
    PHYSICAL_PRODUCT: "Producto físico",
    MARKETING_SEO: "Marketing / SEO",
    UNDEFINED: "No definido",
  };
  return labels[product || ""] || "";
}

export function downloadFile(content: string | ArrayBuffer, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
