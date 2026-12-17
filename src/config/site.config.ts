export const siteConfig = {
  name: "HotellBos",
  domain: "hotellbos.com",
  description: "Beachfront hotel in Trincomalee, Sri Lanka — book your room directly",
  location: {
    country: "Sri Lanka",
    city: "Trincomalee",
    address: "Irrakkandy Bridge, B424, Trincomalee, Sri Lanka",
    coordinates: {
      latitude: 8.7265768,
      longitude: 81.1708535,
    },
  },
  contact: {
    // TODO: replace with the hotel's real phone numbers
    phone: "+94 26 222 0000",
    email: "reservations@hotellbos.com",
    whatsapp: "+94 77 123 4567",
  },
  /** Shared hotel facilities (not tied to a single room). */
  facilities: ["Swimming pool", "Free Wi-Fi", "Restaurant", "Free parking", "Airport & bus-stand pickup on request"],
  checkInTime: "14:00",
  checkOutTime: "11:00",
};
