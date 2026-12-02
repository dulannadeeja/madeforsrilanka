-- Prices are real (owner, 2026-12-02: "sell at the sample prices"). Hotel names, photos and driver-guides stay samples.
UPDATE "price_settings" SET "is_sample" = false;--> statement-breakpoint
UPDATE "vehicles" SET "is_sample" = false;--> statement-breakpoint
UPDATE "experience_options" SET "is_sample" = false;
