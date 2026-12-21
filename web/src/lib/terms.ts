// Traducción al inglés de tipos de vivienda y características habituales.
// Las que no están en la lista se muestran tal cual se escribieron en el panel.
// Para añadir una nueva, basta con añadir una línea aquí.

const types: Record<string, string> = {
  piso: "Flat",
  casa: "House",
  atico: "Penthouse",
  duplex: "Duplex",
  estudio: "Studio",
  apartamento: "Apartment",
  chalet: "Detached house",
  adosado: "Townhouse",
  pareado: "Semi-detached house",
  villa: "Villa",
  loft: "Loft",
  local: "Commercial premises",
  oficina: "Office",
  bajo: "Ground-floor flat",
  finca: "Country house",
  terreno: "Plot of land",
  garaje: "Parking space",
};

const features: Record<string, string> = {
  terraza: "Terrace",
  ascensor: "Lift",
  garaje: "Garage",
  trastero: "Storage room",
  piscina: "Swimming pool",
  jardin: "Garden",
  "aire acondicionado": "Air conditioning",
  calefaccion: "Heating",
  amueblado: "Furnished",
  "vistas al mar": "Sea views",
  mascotas: "Pets allowed",
  exterior: "Exterior-facing",
  reformado: "Renovated",
  patio: "Patio",
  "cerca de la playa": "Near the beach",
  balcon: "Balcony",
  balcones: "Balconies",
  "techos altos": "High ceilings",
  "vistas despejadas": "Open views",
  chimenea: "Fireplace",
  porche: "Porch",
  mirador: "Bay window",
  "vistas a la alcazaba": "Views of the Alcazaba",
  internet: "Internet",
  "zona comunitaria": "Communal area",
  gimnasio: "Gym",
  "plaza de garaje": "Parking space",
  "armarios empotrados": "Built-in wardrobes",
  "cocina equipada": "Fitted kitchen",
  lavadero: "Utility room",
  portero: "Concierge",
};

function key(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function translateType(type: string, locale: string) {
  return locale === "en" ? (types[key(type)] ?? type) : type;
}

export function translateFeature(feature: string, locale: string) {
  return locale === "en" ? (features[key(feature)] ?? feature) : feature;
}

// Título de la casa en el idioma de la página (en inglés, si lo tiene).
export function localizedTitle(p: { title: string; titleEn?: string | null }, locale: string) {
  return locale === "en" && p.titleEn?.trim() ? p.titleEn : p.title;
}
