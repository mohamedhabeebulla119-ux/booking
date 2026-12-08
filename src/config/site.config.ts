export const siteConfig = {
  name: "HotellBos",
  domain: "hotellbos.com",
  description: "Beachfront hotel in Trincomalee, Sri Lanka — book your room directly",
  location: {
    country: "Sri Lanka",
    city: "Trincomalee",
    // TODO: replace with the hotel's real street address (also editable in Admin → Settings)
    address: "Trincomalee, Eastern Province, Sri Lanka",
    coordinates: {
      latitude: 8.5874,
      longitude: 81.2152,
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
