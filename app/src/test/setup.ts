import { setStops, type StopData } from "@/lib/trips/stops";
import STOPS from "@/db/seed/stops.json";

// Tests that plan without a database get the stops from the seed file, the same rows the database gets (lib/trips/stops.ts).
setStops(STOPS as unknown as StopData);
