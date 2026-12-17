export function hotelPin(value: unknown): string | null {
  if (typeof value !== "string" || !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(value.trim())) return null;
  const [lat, lng] = value.split(",").map(Number);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng].join(",") : null;
}

export function directions(pin: string) {
  return "https://www.google.com/maps/dir/?" + new URLSearchParams({
    api: "1", destination: pin, travelmode: "driving", dir_action: "navigate",
  });
}
