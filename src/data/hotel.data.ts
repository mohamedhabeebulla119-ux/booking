export interface HotelInfo {
  name: string;
  tagline: string;
  description: string;
  addressPlaceholder: string;
  phonePlaceholder: string;
  emailPlaceholder: string;
  checkInTime: string;
  checkOutTime: string;
  ratingDemo: string;
  reviewCountDemo: number;
}

export const hotelInfo: HotelInfo = {
  name: "The Grand Luminary",
  tagline: "Boutique Hotel & Coastal Suites",
  description:
    "An elegant boutique sanctuary nestled along the coastline, blending contemporary architectural refinement with warm, attentive hospitality.",
  addressPlaceholder: "100 Oceanview Boulevard, Coastal Bay, CA (Demo Location)",
  phonePlaceholder: "+1 (555) 019-2834 (Demo Inquiries)",
  emailPlaceholder: "reservations@grandluminary.demo",
  checkInTime: "15:00",
  checkOutTime: "11:00",
  ratingDemo: "4.9 / 5.0",
  reviewCountDemo: 482,
};

export interface FeaturedRoom {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  capacity: string;
  maxAdults: number;
  maxChildren: number;
  bedType: string;
  size: string;
  pricePerNight: number;
  currency: string;
  image: string;
  amenities: string[];
  badge?: string;
  isPopular?: boolean;
}

export const featuredRoomsData: FeaturedRoom[] = [
  {
    id: "standard-room",
    name: "Standard Room",
    category: "Classic Comfort",
    shortDescription:
      "A serene and comfortable haven designed for solo travelers or couples, featuring plush bedding, warm oak accents, and modern fixtures.",
    fullDescription:
      "Our Standard Room provides a relaxing retreat after a day of coastal exploration. Thoughtfully arranged with a queen-size pocket-spring mattress, dedicated work desk, Italian rain shower, and quiet garden courtyard orientation.",
    capacity: "Up to 2 Guests",
    maxAdults: 2,
    maxChildren: 1,
    bedType: "1 Queen Bed",
    size: "32 m² / 345 sq ft",
    pricePerNight: 145,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
    amenities: [
      "High-Speed Wi-Fi",
      "Air Conditioning",
      "Rain Shower",
      "Flat Screen TV",
      "Espresso Machine",
      "Work Desk",
    ],
    badge: "Smart Value",
  },
  {
    id: "deluxe-room",
    name: "Deluxe Room",
    category: "Signature Luxury",
    shortDescription:
      "Elevated sophistication with floor-to-ceiling windows, private sunlit balcony, king-sized mattress, and custom marble en-suite bath.",
    fullDescription:
      "The Deluxe Room captures the essence of coastal luxury. Enjoy morning espresso on your private teak terrace, unwind in a soaking tub, and experience premium bedding with high-thread-count Egyptian cotton linens.",
    capacity: "Up to 3 Guests",
    maxAdults: 2,
    maxChildren: 1,
    bedType: "1 King Bed or 2 Twin Beds",
    size: "46 m² / 495 sq ft",
    pricePerNight: 225,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    amenities: [
      "Private Ocean Balcony",
      "King Size Bed",
      "Marble Bath & Tub",
      "Curated Mini Bar",
      "Smart Lighting",
      "Luxury Robes & Slippers",
    ],
    badge: "Most Popular",
    isPopular: true,
  },
  {
    id: "family-suite",
    name: "Family Suite",
    category: "Spacious Living",
    shortDescription:
      "Expansive multi-room suite offering privacy and shared space, featuring connected bedrooms, dedicated living lounge, and child-friendly amenities.",
    fullDescription:
      "Specially crafted for memorable family holidays, this suite combines a grand master bedroom with an adjoining double-twin room. Includes two private bathrooms, an open lounge with dining nook, and personalized concierge assistance.",
    capacity: "Up to 5 Guests",
    maxAdults: 4,
    maxChildren: 2,
    bedType: "1 King Bed + 2 Twin Beds",
    size: "72 m² / 775 sq ft",
    pricePerNight: 360,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    amenities: [
      "Two Separate Bedrooms",
      "Spacious Living Room",
      "Dual Marble Bathrooms",
      "Kitchenette & Fridge",
      "Complimentary Breakfast",
      "Kids Entertainment Pack",
    ],
    badge: "Family Choice",
  },
];

export interface HotelFacility {
  id: string;
  name: string;
  iconName: "Wifi" | "UtensilsCrossed" | "Waves" | "Car" | "Clock" | "Wind";
  tagline: string;
  description: string;
  highlight: string;
}

export const hotelFacilitiesData: HotelFacility[] = [
  {
    id: "wifi",
    name: "Free Wi-Fi",
    iconName: "Wifi",
    tagline: "Ultra-High Speed",
    description: "Complimentary gigabit fiber connection across all guest rooms, lush gardens, lounges, and poolside cabanas.",
    highlight: "Seamless streaming & remote work",
  },
  {
    id: "restaurant",
    name: "Restaurant",
    iconName: "UtensilsCrossed",
    tagline: "Artisan Fine Dining",
    description: "Farm-to-table coastal cuisine, wood-fired specialties, fresh morning bakery, and sommelier-curated wine cellars.",
    highlight: "Open breakfast, lunch & dinner",
  },
  {
    id: "pool",
    name: "Swimming Pool",
    iconName: "Waves",
    tagline: "Heated Infinity Edge",
    description: "Sun-drenched outdoor horizon pool overlooking the shoreline, surrounded by plush teak daybeds and towel service.",
    highlight: "Dedicated poolside beverage service",
  },
  {
    id: "parking",
    name: "Parking",
    iconName: "Car",
    tagline: "Valet & Self-Parking",
    description: "Secure, covered parking with complimentary 24/7 valet service and universal high-speed EV charging stations.",
    highlight: "24-hour video security surveillance",
  },
  {
    id: "room-service",
    name: "Room Service",
    iconName: "Clock",
    tagline: "24/7 In-Room Dining",
    description: "Freshly prepared gourmet dishes and midnight refreshments delivered directly to your bedside at any hour.",
    highlight: "Contactless digital ordering available",
  },
  {
    id: "air-conditioning",
    name: "Air Conditioning",
    iconName: "Wind",
    tagline: "Whisper Climate Control",
    description: "Eco-friendly, whisper-quiet multi-zone HVAC with HEPA micro-filtration for clean, perfectly conditioned air.",
    highlight: "Individual in-room digital thermostat",
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: "Exterior" | "Rooms" | "Restaurant" | "Pool" | "Reception";
  image: string;
  description: string;
}

export const galleryItemsData: GalleryItem[] = [
  {
    id: "gal-exterior",
    title: "Hotel Exterior & Landscaped Grounds",
    category: "Exterior",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    description: "The grand architectural silhouette surrounded by palms and illuminated evening walkways.",
  },
  {
    id: "gal-rooms",
    title: "Deluxe Sunlit Guest Suites",
    category: "Rooms",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    description: "Floor-to-ceiling windows inviting warm natural daylight across handcrafted wood interiors.",
  },
  {
    id: "gal-restaurant",
    title: "The Terrace Coastal Restaurant",
    category: "Restaurant",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    description: "Sophisticated culinary space offering fresh seafood, artisan cocktails, and candlelight evenings.",
  },
  {
    id: "gal-pool",
    title: "Horizon Edge Swimming Pool",
    category: "Pool",
    image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80",
    description: "Tranquil azure waters framed by private cabanas and peaceful coastal breezes.",
  },
  {
    id: "gal-reception",
    title: "Grand Reception & Welcome Lounge",
    category: "Reception",
    image: "https://images.unsplash.com/photo-1521783988139-89397d761dce?auto=format&fit=crop&w=1200&q=80",
    description: "High vaulted ceilings, imported Italian marble, and personal 24-hour concierge desk.",
  },
];
