-- Real road km and drive times with a buffer (researched time + 15%, rounded up to 10 min) for the 33 roads the ready trips use (decisions.md 2026-12-06).
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','anuradhapura',200,280) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','ella',250,420) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','elpitiya',130,180) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','galle',150,200) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','kandy',115,210) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','mirissa',190,230) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','sigiriya',165,230) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','trinco',270,420) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('airport','udawalawe',220,340) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('anuradhapura','sigiriya',80,120) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','elpitiya',200,340) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','galle',190,320) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','kandy',136,330) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','mirissa',165,280) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','nuwara',58,140) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','udawalawe',90,140) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('ella','yala',95,140) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('elpitiya','galle',35,60) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('elpitiya','mirissa',70,100) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('elpitiya','udawalawe',160,230) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('elpitiya','yala',185,200) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('galle','mirissa',40,60) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('galle','yala',155,180) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('kandy','nuwara',78,190) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('kandy','polonnaruwa',140,220) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('kandy','sigiriya',90,150) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('kandy','trinco',215,290) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('mirissa','udawalawe',110,180) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('mirissa','yala',130,180) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('polonnaruwa','sigiriya',60,90) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('sigiriya','trinco',100,140) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('sigiriya','yala',285,430) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes") VALUES ('udawalawe','yala',85,130) ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes";
