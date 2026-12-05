/** Every price setting the site uses. The owner accepted these as the real prices on 2026-12-02; later changes are made in the admin. */
export const PRICE_SETTINGS: { key: string; valueUsd: number; label: string }[] = [
  { key: "car.per_7_nights.up_to_2", valueUsd: 780, label: "Car + driver-guide, per 7 nights, up to 2 guests" },
  { key: "car.per_7_nights.up_to_6", valueUsd: 1080, label: "Van + driver-guide, per 7 nights, 3–6 guests" },
  { key: "car.per_7_nights.more", valueUsd: 1380, label: "Large van + driver-guide, per 7 nights, 7+ guests" },
  { key: "car.upgrade_4x4", valueUsd: 520, label: "4×4 upgrade for 1–2 guests, per trip" },
  { key: "hotel.Simple.per_room_night", valueUsd: 70, label: "Simple hotel, per room per night" },
  { key: "hotel.Boutique.per_room_night", valueUsd: 130, label: "Boutique hotel, per room per night" },
  { key: "hotel.Luxury.per_room_night", valueUsd: 260, label: "Luxury hotel, per room per night" },
  { key: "tickets.adult_per_trip", valueUsd: 110, label: "Tickets and site guides, per adult (12+), per trip" },
  { key: "tickets.child_2_11_per_trip", valueUsd: 55, label: "Tickets and site guides, per child aged 2–11, per trip" },
  { key: "extra.honeymoon_surprise", valueUsd: 60, label: "Honeymoon surprise (cake and room flowers)" },
  { key: "extra.ayurveda_per_person_day", valueUsd: 60, label: "Ayurveda add-on, per person per day (3 days)" },
  { key: "driver.stay_per_night", valueUsd: 25, label: "Driver-guide's room and meals, per night (own hotels, car hire)" },
  { key: "own_hotels.free_km", valueUsd: 15, label: "Own hotel within this many km of the stop: no change" },
  { key: "own_hotels.extra_per_km", valueUsd: 0.5, label: "Own hotel further away: per extra km driven" },
  { key: "hire.km_included_per_day", valueUsd: 150, label: "Car hire: km included per day" },
  { key: "hire.extra_hour", valueUsd: 8, label: "Car hire: extra hour (only when safe)" },
  { key: "hire.day_out_km", valueUsd: 60, label: "Car hire: km counted for a day out from the same base" },
  { key: "hire.max_days", valueUsd: 30, label: "Car hire: longest hire in days" },
  { key: "booking.deposit_percent", valueUsd: 30, label: "Deposit to book a trip (%)" },
  { key: "quote.hold_days", valueUsd: 7, label: "A sent plan keeps its price for this many days" },
];

/**
 * Cost + margin (decisions.md 2026-12-04): what we pay, and one margin (%) per kind of cost. The selling price = cost + margin.
 * Off until the owner gives the real numbers ("pricing.cost_model" = 0): today's prices above stay in use.
 * Every value here is a SAMPLE (placeholder, not the owner's numbers). Vehicle day and km costs are on the vehicles table.
 */
export const COST_SETTINGS: { key: string; valueUsd: number; label: string }[] = [
  { key: "pricing.cost_model", valueUsd: 0, label: "Price from cost + margin (1 = on, 0 = off: use the fixed prices)" },
  { key: "cost.guide.per_day", valueUsd: 30, label: "Driver-guide pay, per day (trip nights + 1)" },
  { key: "cost.guide.stay_per_night", valueUsd: 15, label: "Driver-guide's room and meals, per night (our cost)" },
  { key: "cost.km.safety_percent", valueUsd: 10, label: "Extra km to cover detours, % of the trip's km" },
  { key: "cost.hotel.Simple.per_room_night", valueUsd: 60, label: "Simple hotel, our cost per room per night" },
  { key: "cost.hotel.Boutique.per_room_night", valueUsd: 115, label: "Boutique hotel, our cost per room per night" },
  { key: "cost.hotel.Luxury.per_room_night", valueUsd: 230, label: "Luxury hotel, our cost per room per night" },
  { key: "cost.extra.honeymoon_surprise", valueUsd: 40, label: "Honeymoon surprise, our cost" },
  { key: "cost.extra.ayurveda_per_person_day", valueUsd: 45, label: "Ayurveda add-on, our cost per person per day" },
  { key: "margin.transport", valueUsd: 25, label: "Margin on driver-guide and vehicle (%)" },
  { key: "margin.hotels", valueUsd: 10, label: "Margin on hotels (%)" },
  { key: "margin.tickets", valueUsd: 0, label: "Margin on tickets and site guides (%)" },
  { key: "margin.things", valueUsd: 15, label: "Margin on things to do (%)" },
  { key: "margin.extras", valueUsd: 20, label: "Margin on extras: honeymoon surprise, Ayurveda (%)" },
];

/** SAMPLE vehicle costs (our cost): day rate and per km (fuel and wear). Same ids as the vehicles table. */
export const VEHICLE_COSTS: Record<string, { dayUsd: number; perKmUsd: number }> = {
  car: { dayUsd: 35, perKmUsd: 0.12 },
  van: { dayUsd: 50, perKmUsd: 0.16 },
  large: { dayUsd: 70, perKmUsd: 0.22 },
  x4: { dayUsd: 60, perKmUsd: 0.18 },
};
