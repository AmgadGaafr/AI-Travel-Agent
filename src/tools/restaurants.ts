type GeoapifyPlace = {
  properties: {
    place_id?: string;
    name?: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    country?: string;
    categories?: string[];
    lat?: number;
    lon?: number;
    distance?: number;
  };
};

type GeoapifyResponse = {
  features: GeoapifyPlace[];
};

const cuisineCategories: Record<string, string> = {
  italienne: "catering.restaurant.italian",
  française: "catering.restaurant.french",
  japonaise: "catering.restaurant.japanese",
  chinoise: "catering.restaurant.chinese",
  indienne: "catering.restaurant.indian",
};

export async function searchRestaurants(
  city: string,
  cuisine: string
) {
  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEOAPIFY_API_KEY est manquante dans le fichier .env"
    );
  }

  // On commence par géocoder la ville.
  const geocodeUrl =
    `https://api.geoapify.com/v1/geocode/search` +
    `?text=${encodeURIComponent(city)}` +
    `&format=json` +
    `&limit=1` +
    `&apiKey=${apiKey}`;

  const geocodeResponse = await fetch(geocodeUrl);

  if (!geocodeResponse.ok) {
    throw new Error(
      `Geoapify geocoding error: ${geocodeResponse.status}`
    );
  }

  const geocodeData = await geocodeResponse.json();

  const location = geocodeData.results?.[0];

  if (!location) {
    throw new Error(`Ville introuvable : ${city}`);
  }

  const latitude = location.lat;
  const longitude = location.lon;

  // Catégorie de restaurant.
  const category =
    cuisineCategories[cuisine.toLowerCase()] ??
    "catering.restaurant";

  // Recherche dans un rayon de 5 km.
  const placesUrl =
    `https://api.geoapify.com/v2/places` +
    `?categories=${encodeURIComponent(category)}` +
    `&filter=circle:${longitude},${latitude},5000` +
    `&limit=5` +
    `&lang=fr` +
    `&apiKey=${apiKey}`;

  const placesResponse = await fetch(placesUrl);

  if (!placesResponse.ok) {
    const errorBody = await placesResponse.text();

    throw new Error(
      `Geoapify Places error: ${placesResponse.status}\n${errorBody}`
    );
  }

  const data =
    (await placesResponse.json()) as GeoapifyResponse;

  return {
    city,
    cuisine,
    count: data.features.length,

    restaurants: data.features.map((place) => {
      const p = place.properties;

      return {
        id: p.place_id,
        name: p.name,
        address: [
          p.address_line1,
          p.address_line2,
          p.city,
          p.country,
        ]
          .filter(Boolean)
          .join(", "),
        categories: p.categories,
        latitude: p.lat,
        longitude: p.lon,
        distance: p.distance,
      };
    }),
  };
}