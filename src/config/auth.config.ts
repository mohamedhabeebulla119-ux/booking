export const authConfig = {
  jwtSecret: process.env.JWT_SECRET || "default_development_secret_change_in_production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: "hotel_booking_token",
  refreshCookieName: "hotel_booking_refresh_token",
  saltRounds: 10,
};
