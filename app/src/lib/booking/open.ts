import "server-only";
/**
 * Is booking open? On the live site only when BOOKING_OPEN=1 is set in Vercel (the owner opens it when prices, bank details
 * and the terms are real). Test sites and local runs are always open, so bookings can be tried there.
 */
export const bookingOpen = () => process.env.BOOKING_OPEN === "1" || process.env.VERCEL_ENV !== "production";
