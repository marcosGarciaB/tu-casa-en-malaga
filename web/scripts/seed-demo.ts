// Casas de DEMOSTRACIÓN con fotos reales (Pexels), para ver la web con datos.
// Solo para el proyecto de Supabase de desarrollo, nunca para producción.
//
// Qué hace (se puede repetir sin duplicar nada):
// 1. Reduce las fotos de ../fotos-prueba (casaN-M.jpg) a WebP de 1600 px en
//    public/demo/, como haría el panel al subirlas.
// 2. Archiva (activo = 0) las 10 casas de prueba de la fase 1.
// 3. Crea o actualiza las 8 casas de demostración (en español e inglés) y sus fotos.
//
// Uso: npm run db:seed-demo

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { eq, inArray } from "drizzle-orm";
import { db } from "../src/db";
import { properties, propertyImages, type NewProperty } from "../src/db/schema";
import { assertSeedAllowed } from "./seed-guard";

const SRC = path.resolve("../fotos-prueba");
const OUT = path.resolve("public/demo");

const oldTestSlugs = [
  "piso-luminoso-centro",
  "atico-con-terraza-playa",
  "casa-adosada-residencial-norte",
  "estudio-casco-antiguo",
  "alquiler-piso-zona-universitaria",
  "alquiler-apartamento-playa",
  "alquiler-casa-con-garaje",
  "piso-reservado-centro",
  "local-comercial-borrador",
  "duplex-zona-universitaria",
];

type Demo = Omit<NewProperty, "status" | "isActive"> & { photos: string };

const demos: Demo[] = [
  {
    photos: "casa1",
    slug: "villa-jardin-vistas-mar-cerrado-de-calderon",
    title: "Villa con jardín y vistas al mar en Cerrado de Calderón",
    description:
      "Villa independiente en una de las urbanizaciones más tranquilas del este de Málaga, rodeada de pinos y con vistas abiertas al mar desde el salón y las terrazas.\n\nLa planta principal tiene un salón amplio con chimenea, cocina independiente con office y salida al jardín. Arriba, cuatro dormitorios dobles, dos de ellos en suite. En la planta baja, un dormitorio de invitados con baño propio, bodega y garaje para dos coches.\n\nJardín de más de 600 m² con piscina, zona de barbacoa y riego automático. A 10 minutos en coche del centro y de las playas de El Palo.",
    titleEn: "Villa with garden and sea views in Cerrado de Calderón",
    descriptionEn:
      "Detached villa in one of the quietest residential estates in eastern Málaga, surrounded by pine trees and with open sea views from the living room and terraces.\n\nThe main floor has a spacious living room with fireplace, a separate kitchen with breakfast area and access to the garden. Upstairs, four double bedrooms, two of them en suite. On the lower floor, a guest bedroom with its own bathroom, a wine cellar and a garage for two cars.\n\nGarden of over 600 m² with swimming pool, barbecue area and automatic irrigation. 10 minutes by car from the city centre and the beaches of El Palo.",
    operation: "sale",
    type: "Villa",
    price: 1150000,
    bedrooms: 5,
    bathrooms: 4,
    areaM2: 380,
    zone: "Cerrado de Calderón",
    address: "Camino de la Desviación",
    lat: 36.7262,
    lng: -4.3714,
    energyRating: "B",
    features: ["Jardín", "Piscina", "Vistas al mar", "Garaje", "Chimenea", "Aire acondicionado", "Trastero"],
    featured: true,
  },
  {
    photos: "casa2",
    slug: "casa-con-encanto-cerca-playa-el-palo",
    title: "Casa con encanto a dos calles de la playa en El Palo",
    description:
      "Casa de dos plantas con mucho carácter en el barrio marinero de El Palo, a un paseo de la playa y de los chiringuitos.\n\nPlanta baja con salón comedor, cocina reformada y un patio con buganvilla ideal para comer fuera casi todo el año. Arriba, tres dormitorios, baño completo y una terraza con vistas a la sierra.\n\nCarpintería de madera recién restaurada e instalación eléctrica nueva. Una casa para vivir el barrio todo el año.",
    titleEn: "Charming house two streets from the beach in El Palo",
    descriptionEn:
      "Two-storey house full of character in the old fishing quarter of El Palo, a short walk from the beach and the seafront restaurants.\n\nThe ground floor has a living and dining room, a renovated kitchen and a patio with bougainvillea, perfect for eating outdoors almost all year round. Upstairs, three bedrooms, a full bathroom and a terrace with mountain views.\n\nWooden joinery recently restored and new electrical installation. A home for enjoying the neighbourhood all year.",
    operation: "sale",
    type: "Casa",
    price: 465000,
    bedrooms: 3,
    bathrooms: 2,
    areaM2: 145,
    zone: "El Palo",
    address: "Calle Bolivia",
    lat: 36.7196,
    lng: -4.3601,
    energyRating: "E",
    features: ["Patio", "Terraza", "Reformado", "Cerca de la playa"],
    featured: false,
  },
  {
    photos: "casa3",
    slug: "piso-senorial-balcones-centro-historico",
    title: "Piso señorial con balcones en el Centro Histórico",
    description:
      "Piso en un edificio clásico de finales del siglo XIX, con fachada restaurada, portal de mármol y ascensor.\n\nTres dormitorios, dos baños completos y un salón con tres balcones a la calle que llenan la casa de luz. Techos de casi cuatro metros, molduras originales y suelos hidráulicos recuperados.\n\nA dos minutos de la calle Larios, la Catedral y el mercado de Atarazanas. Ideal como vivienda o como inversión.",
    titleEn: "Elegant flat with balconies in the historic centre",
    descriptionEn:
      "Flat in a classic late-19th-century building with a restored façade, marble entrance hall and lift.\n\nThree bedrooms, two full bathrooms and a living room with three balconies onto the street that fill the home with light. Ceilings almost four metres high, original mouldings and restored hydraulic tiles.\n\nTwo minutes from Calle Larios, the Cathedral and Atarazanas market. Ideal as a home or as an investment.",
    operation: "sale",
    type: "Piso",
    price: 595000,
    bedrooms: 3,
    bathrooms: 2,
    areaM2: 132,
    zone: "Centro Histórico",
    address: "Calle Granada",
    lat: 36.7224,
    lng: -4.4192,
    energyRating: "D",
    features: ["Ascensor", "Balcones", "Techos altos", "Aire acondicionado", "Exterior"],
    featured: true,
  },
  {
    photos: "casa4",
    slug: "atico-terraza-vistas-soho",
    title: "Ático con terraza y vistas a la ciudad en el Soho",
    description:
      "Ático en la última planta de un edificio de esquina en el Soho, el barrio de las galerías y el arte urbano, a cinco minutos del puerto.\n\nTerraza de 30 m² que rodea la vivienda, con vistas a los tejados del centro y al monte Gibralfaro. Dos dormitorios dobles, dos baños y un salón con cocina abierta.\n\nReformado hace dos años, con aire acondicionado por conductos y ventanas con rotura de puente térmico.",
    titleEn: "Penthouse with terrace and city views in Soho",
    descriptionEn:
      "Penthouse on the top floor of a corner building in Soho, the neighbourhood of galleries and street art, five minutes from the port.\n\nA 30 m² terrace wraps around the home, with views over the rooftops of the centre and Gibralfaro hill. Two double bedrooms, two bathrooms and a living room with open-plan kitchen.\n\nRenovated two years ago, with ducted air conditioning and thermally insulated windows.",
    operation: "sale",
    type: "Ático",
    price: 520000,
    bedrooms: 2,
    bathrooms: 2,
    areaM2: 95,
    zone: "Soho",
    address: "Calle Tomás Heredia",
    lat: 36.7176,
    lng: -4.4255,
    energyRating: "C",
    features: ["Terraza", "Ascensor", "Vistas despejadas", "Aire acondicionado", "Reformado"],
    featured: true,
  },
  {
    photos: "casa5",
    slug: "piso-alquiler-esquina-la-malagueta",
    title: "Piso luminoso en esquina junto a La Malagueta",
    description:
      "Piso en alquiler de larga temporada en un edificio de esquina con balcones corridos, a tres minutos andando de la playa de La Malagueta.\n\nDos dormitorios, un baño completo, salón con dos balcones y cocina equipada. Se alquila amueblado y listo para entrar a vivir.\n\nGastos de comunidad incluidos en el precio. Se piden dos meses de fianza.",
    titleEn: "Bright corner flat next to La Malagueta",
    descriptionEn:
      "Long-term rental flat in a corner building with wraparound balconies, a three-minute walk from La Malagueta beach.\n\nTwo bedrooms, one full bathroom, a living room with two balconies and a fitted kitchen. Rented furnished and ready to move into.\n\nCommunity fees included in the price. Two months' deposit required.",
    operation: "rent",
    type: "Piso",
    price: 1650,
    bedrooms: 2,
    bathrooms: 1,
    areaM2: 78,
    zone: "La Malagueta",
    address: "Paseo de Reding",
    lat: 36.7206,
    lng: -4.4087,
    energyRating: "D",
    features: ["Amueblado", "Balcón", "Ascensor", "Cerca de la playa"],
    featured: true,
  },
  {
    photos: "casa6",
    slug: "villa-entre-pinos-el-limonar",
    title: "Villa entre pinos en El Limonar",
    description:
      "Villa de los años cincuenta en El Limonar, el barrio de las casas con jardín entre el centro y el mar, rodeada de pinos centenarios.\n\nCuatro dormitorios, tres baños, salón con chimenea y un porche cubierto que mira al jardín y a la piscina. Conserva detalles originales como la escalera de madera y las rejas forjadas.\n\nParcela de 900 m² con garaje y entrada independiente para el servicio.",
    titleEn: "Villa among the pines in El Limonar",
    descriptionEn:
      "1950s villa in El Limonar, the neighbourhood of houses with gardens between the city centre and the sea, surrounded by century-old pine trees.\n\nFour bedrooms, three bathrooms, a living room with fireplace and a covered porch overlooking the garden and the pool. It keeps original details such as the wooden staircase and wrought-iron grilles.\n\n900 m² plot with garage and a separate service entrance.",
    operation: "sale",
    type: "Villa",
    price: 890000,
    bedrooms: 4,
    bathrooms: 3,
    areaM2: 260,
    zone: "El Limonar",
    address: "Paseo de Miramar",
    lat: 36.7232,
    lng: -4.3985,
    energyRating: "C",
    features: ["Jardín", "Piscina", "Garaje", "Chimenea", "Porche"],
    featured: false,
  },
  {
    photos: "casa7",
    slug: "piso-alquiler-edificio-modernista-ensanche",
    title: "Piso en edificio modernista del Ensanche Centro",
    description:
      "Piso en alquiler en un edificio modernista con la fachada recién pintada, junto a la Alameda Principal y a un paseo del puerto.\n\nDos dormitorios, un baño, salón con mirador y cocina independiente. Techos altos y suelos de madera.\n\nSe alquila amueblado, con contrato de larga temporada.",
    titleEn: "Flat in a modernist building in Ensanche Centro",
    descriptionEn:
      "Rental flat in a modernist building with a freshly painted façade, next to the Alameda Principal and a short walk from the port.\n\nTwo bedrooms, one bathroom, a living room with a bay window and a separate kitchen. High ceilings and wooden floors.\n\nRented furnished, on a long-term contract.",
    operation: "rent",
    type: "Piso",
    price: 1200,
    bedrooms: 2,
    bathrooms: 1,
    areaM2: 70,
    zone: "Ensanche Centro",
    address: "Calle Córdoba",
    lat: 36.7191,
    lng: -4.4227,
    energyRating: "E",
    features: ["Amueblado", "Ascensor", "Techos altos", "Mirador"],
    featured: false,
  },
  {
    photos: "casa8",
    slug: "loft-alquiler-torreon-lagunillas",
    title: "Loft con torreón y terraza en Lagunillas",
    description:
      "Loft diáfano en la última planta de un edificio con torreón, en el barrio de Lagunillas, lleno de murales y talleres de artistas.\n\nUn dormitorio en altillo, baño con ducha y una pequeña terraza con vistas a la Alcazaba. Perfecto para una persona o una pareja.\n\nSe admiten mascotas. Suministros a cargo del inquilino.",
    titleEn: "Loft with turret and terrace in Lagunillas",
    descriptionEn:
      "Open-plan loft on the top floor of a building with a turret, in the Lagunillas neighbourhood, full of murals and artists' studios.\n\nA mezzanine bedroom, a shower room and a small terrace with views of the Alcazaba. Perfect for one person or a couple.\n\nPets allowed. Utilities paid by the tenant.",
    operation: "rent",
    type: "Loft",
    price: 950,
    bedrooms: 1,
    bathrooms: 1,
    areaM2: 55,
    zone: "Lagunillas",
    address: "Calle Lagunillas",
    lat: 36.7262,
    lng: -4.4154,
    energyRating: "F",
    features: ["Amueblado", "Terraza", "Mascotas", "Vistas a la Alcazaba"],
    featured: false,
  },
];

async function compressPhotos() {
  fs.mkdirSync(OUT, { recursive: true });
  const files = fs.readdirSync(SRC).filter((f) => /^casa\d+-\d+\.jpe?g$/i.test(f));
  let before = 0;
  let after = 0;
  for (const file of files) {
    const target = path.join(OUT, file.replace(/\.jpe?g$/i, ".webp"));
    before += fs.statSync(path.join(SRC, file)).size;
    if (!fs.existsSync(target)) {
      await sharp(path.join(SRC, file))
        .rotate() // respeta la orientación de la cámara
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(target);
    }
    after += fs.statSync(target).size;
  }
  const mb = (n: number) => (n / 1024 / 1024).toFixed(1);
  console.log(`Fotos: ${files.length} reducidas de ${mb(before)} MB a ${mb(after)} MB (public/demo).`);
  return files.map((f) => f.replace(/\.jpe?g$/i, ""));
}

async function main() {
  assertSeedAllowed();
  const photoNames = await compressPhotos();

  const archived = await db
    .update(properties)
    .set({ isActive: false })
    .where(inArray(properties.slug, oldTestSlugs))
    .returning({ slug: properties.slug });
  console.log(`Casas de prueba de la fase 1 archivadas: ${archived.length}.`);

  for (const { photos, ...data } of demos) {
    const [row] = await db
      .insert(properties)
      .values({ ...data, status: "published", isActive: true })
      .onConflictDoUpdate({
        target: properties.slug,
        set: { ...data, status: "published", isActive: true },
      })
      .returning({ id: properties.id });

    // Fotos de la casa: casaN-1, casaN-2... (la 1 es la portada).
    const names = photoNames
      .filter((n) => n.startsWith(`${photos}-`))
      .sort((a, b) => Number(a.split("-")[1]) - Number(b.split("-")[1]));
    await db.delete(propertyImages).where(eq(propertyImages.propertyId, row.id));
    if (names.length > 0) {
      await db.insert(propertyImages).values(
        names.map((n, i) => ({
          propertyId: row.id,
          url: `/demo/${n}.webp`,
          position: i,
          isCover: i === 0,
        })),
      );
    }
    console.log(`· ${data.title} (${names.length} fotos)`);
  }

  console.log("Listo.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
