import { PrismaClient, RoleType, RoomStatus } from "@prisma/client";
import crypto from "crypto";

// Must match src/lib/auth/password.ts (PBKDF2 "salt:hash" format)
function hashPassword(plainText) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(plainText, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

// Local demo credentials (development only)
const DEMO_ADMIN_PASSWORD = "Admin@12345";
const DEMO_GUEST_PASSWORD = "Guest@12345";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting HotelBoss database seeding...");

  // 1. Seed Roles
  console.log("Seeding roles...");
  const adminRole = await prisma.role.upsert({
    where: { name: RoleType.ADMIN },
    update: {},
    create: {
      name: RoleType.ADMIN,
      description: "Full hotel administrator with booking and room management permissions",
    },
  });

  const customerRole = await prisma.role.upsert({
    where: { name: RoleType.CUSTOMER },
    update: {},
    create: {
      name: RoleType.CUSTOMER,
      description: "Standard customer account with booking privileges",
    },
  });

  const staffRole = await prisma.role.upsert({
    where: { name: RoleType.STAFF },
    update: {},
    create: {
      name: RoleType.STAFF,
      description: "Hotel staff member with check-in and room service permissions",
    },
  });

  // 2. Seed Default Admin & Guest User
  console.log("Seeding users...");
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@hotelboss.lk" },
    update: { passwordHash: hashPassword(DEMO_ADMIN_PASSWORD) },
    create: {
      email: "admin@hotelboss.lk",
      firstName: "Admin",
      lastName: "Manager",
      passwordHash: hashPassword(DEMO_ADMIN_PASSWORD),
      roleId: adminRole.id,
      phoneNumber: "+94 77 123 4567",
      country: "Sri Lanka",
    },
  });

  const guestUser = await prisma.user.upsert({
    where: { email: "guest@hotelboss.lk" },
    update: { passwordHash: hashPassword(DEMO_GUEST_PASSWORD) },
    create: {
      email: "guest@hotelboss.lk",
      firstName: "Kasun",
      lastName: "Perera",
      passwordHash: hashPassword(DEMO_GUEST_PASSWORD),
      roleId: customerRole.id,
      phoneNumber: "+94 71 987 6543",
      country: "Sri Lanka",
    },
  });

  // 3. Seed Amenities
  console.log("Seeding amenities...");
  const amenitiesData = [
    { name: "High-Speed Wi-Fi", category: "General", icon: "wifi" },
    { name: "Sea View", category: "View", icon: "waves" },
    { name: "Garden View", category: "View", icon: "trees" },
    { name: "Hot Water", category: "Bathroom", icon: "shower-head" },
    { name: "Bathtub", category: "Bathroom", icon: "bath" },
    { name: "Private Balcony", category: "Outdoor", icon: "maximize" },
    { name: "Artisan Breakfast Included", category: "Dining", icon: "coffee" },
    { name: "Private Plunge Pool", category: "Outdoor", icon: "droplets" },
    { name: "Air Conditioning", category: "Room", icon: "wind" },
    { name: "King Size Plush Bed", category: "Room", icon: "bed" },
    { name: "Mini Bar & Refreshments", category: "Dining", icon: "cup-soda" },
    { name: "Smart TV", category: "Room", icon: "tv" },
    { name: "Refrigerator", category: "Room", icon: "refrigerator" },
    { name: "Ceiling Fan", category: "Room", icon: "fan" },
  ];

  const amenities = [];
  for (const a of amenitiesData) {
    const item = await prisma.amenity.upsert({
      where: { name: a.name },
      update: {},
      create: a,
    });
    amenities.push(item);
  }

  // 4. Seed Room Types
  console.log("Seeding room types...");
  const roomTypesData = [
    {
      name: "Deluxe Sunlit Suite",
      slug: "deluxe-sunlit-suite",
      description: "Direct morning sunlight, plush king bed, private balcony overlooking the gardens and sea.",
      basePrice: 180.0,
      maxAdults: 2,
      maxChildren: 1,
      sizeSqM: 48,
      bedType: "1 King Bed",
      image: "/images/hotel-hero.jpg",
    },
    {
      name: "Oceanfront Balcony Villa",
      slug: "oceanfront-balcony-villa",
      description: "Panoramic turquoise sea view, open sliding doors, outdoor sunbeds, and coastal breeze.",
      basePrice: 290.0,
      maxAdults: 3,
      maxChildren: 1,
      sizeSqM: 65,
      bedType: "1 King Bed + 1 Daybed",
      image: "/images/hotel-hero-2.jpg",
    },
    {
      name: "Presidential Luxury Suite",
      slug: "presidential-luxury-suite",
      description: "Exclusive top-floor suite featuring private plunge pool, butler service, and dedicated sunset lounge.",
      basePrice: 450.0,
      maxAdults: 4,
      maxChildren: 2,
      sizeSqM: 95,
      bedType: "2 King Beds",
      image: "/images/hotel-hero.jpg",
    },
    {
      name: "Superior Garden Villa",
      slug: "superior-garden-villa",
      description: "Nestled in lush tropical palm gardens with private outdoor rain shower and serene sun deck.",
      basePrice: 220.0,
      maxAdults: 2,
      maxChildren: 1,
      sizeSqM: 55,
      bedType: "1 King Bed",
      image: "/images/hotel-hero-2.jpg",
    },
  ];

  for (let i = 0; i < roomTypesData.length; i++) {
    const rt = roomTypesData[i];
    const roomType = await prisma.roomType.upsert({
      where: { slug: rt.slug },
      update: {
        name: rt.name,
        description: rt.description,
        basePrice: rt.basePrice,
        maxAdults: rt.maxAdults,
        maxChildren: rt.maxChildren,
        sizeSqM: rt.sizeSqM,
        bedType: rt.bedType,
      },
      create: {
        name: rt.name,
        slug: rt.slug,
        description: rt.description,
        basePrice: rt.basePrice,
        maxAdults: rt.maxAdults,
        maxChildren: rt.maxChildren,
        sizeSqM: rt.sizeSqM,
        bedType: rt.bedType,
      },
    });

    // 5. Seed Rooms for this RoomType
    const roomNumber = `${100 * (i + 1) + 1}`;
    const room = await prisma.room.upsert({
      where: { roomNumber },
      update: {
        roomTypeId: roomType.id,
      },
      create: {
        roomNumber,
        roomTypeId: roomType.id,
        status: RoomStatus.AVAILABLE,
        floor: i + 1,
        customPrice: rt.basePrice,
      },
    });

    // Add Image
    const existingImages = await prisma.roomImage.findMany({
      where: { roomId: room.id },
    });
    if (existingImages.length === 0) {
      await prisma.roomImage.create({
        data: {
          roomId: room.id,
          imageUrl: rt.image,
          altText: rt.name,
          isFeatured: true,
          displayOrder: 0,
        },
      });
    }

    // Connect demo specifications — only for rooms that have none yet,
    // so re-running the seed never overwrites what the admin set.
    const DEMO_SPECS = [
      ["Garden View", "Hot Water", "Air Conditioning", "High-Speed Wi-Fi"],
      ["Sea View", "Private Balcony", "Hot Water", "Air Conditioning", "High-Speed Wi-Fi"],
      ["Sea View", "Private Balcony", "Bathtub", "Hot Water", "Air Conditioning", "Smart TV", "High-Speed Wi-Fi"],
      ["Garden View", "Private Balcony", "Hot Water", "Ceiling Fan", "High-Speed Wi-Fi"],
    ];
    const hasSpecs = await prisma.roomAmenity.count({ where: { roomId: room.id } });
    const specNames = hasSpecs ? [] : DEMO_SPECS[i % DEMO_SPECS.length];
    for (const amenity of amenities.filter((am) => specNames.includes(am.name))) {
      await prisma.roomAmenity.upsert({
        where: {
          roomId_amenityId: {
            roomId: room.id,
            amenityId: amenity.id,
          },
        },
        update: {},
        create: {
          roomId: room.id,
          amenityId: amenity.id,
        },
      });
    }
  }

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
