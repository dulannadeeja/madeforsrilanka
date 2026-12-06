ALTER TABLE "experiences" ADD COLUMN "drive_stop" text;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "drive_minutes" integer;--> statement-breakpoint
ALTER TABLE "road_legs" ADD COLUMN "source" text;--> statement-breakpoint
ALTER TABLE "road_legs" ADD COLUMN "measured_on" date;--> statement-breakpoint
-- Measured roads and side trips (OpenStreetMap, decisions.md 2026-12-06).
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','anuradhapura',178,280,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','arugam',331,470,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','ella',218,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','elpitiya',128,180,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','galle',159,200,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','hikkaduwa',148,170,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','kandy',108,210,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','mirissa',183,230,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','nuwara',161,330,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','polonnaruwa',200,280,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','sigiriya',152,230,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','trinco',240,420,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','udawalawe',187,340,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('airport','yala',305,350,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','arugam',309,460,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','ella',231,380,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','elpitiya',269,370,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','galle',301,400,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','hikkaduwa',290,390,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','kandy',135,210,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','mirissa',324,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','nuwara',208,430,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','polonnaruwa',101,150,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','sigiriya',70,120,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','trinco',108,160,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','udawalawe',302,460,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('anuradhapura','yala',334,530,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','ella',133,190,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','elpitiya',301,360,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','galle',278,340,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','hikkaduwa',298,370,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','kandy',214,320,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','mirissa',257,330,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','nuwara',187,360,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','polonnaruwa',208,310,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','sigiriya',262,380,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','trinco',247,380,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','udawalawe',177,280,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('arugam','yala',172,260,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','elpitiya',221,340,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','galle',197,320,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','hikkaduwa',217,260,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','kandy',136,330,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','mirissa',176,280,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','nuwara',59,150,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','polonnaruwa',169,270,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','sigiriya',186,310,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','trinco',274,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','udawalawe',96,170,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('ella','yala',107,170,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','galle',40,60,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','hikkaduwa',29,40,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','kandy',190,240,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','mirissa',63,100,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','nuwara',223,390,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','polonnaruwa',291,360,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','sigiriya',243,300,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','trinco',331,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','udawalawe',160,230,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('elpitiya','yala',185,220,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','hikkaduwa',19,30,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','kandy',221,270,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','mirissa',33,60,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','nuwara',261,430,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','polonnaruwa',323,390,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','sigiriya',274,330,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','trinco',362,450,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','udawalawe',138,170,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('galle','yala',162,200,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','kandy',210,260,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','mirissa',60,80,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','nuwara',244,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','polonnaruwa',312,380,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','sigiriya',263,320,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','trinco',351,450,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','udawalawe',157,200,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('hikkaduwa','yala',182,230,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','mirissa',244,290,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','nuwara',74,190,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','polonnaruwa',139,220,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','sigiriya',90,150,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','trinco',178,290,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','udawalawe',207,310,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('kandy','yala',241,370,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','nuwara',237,410,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','polonnaruwa',347,420,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','sigiriya',298,360,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','trinco',386,480,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','udawalawe',114,180,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('mirissa','yala',139,190,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('nuwara','polonnaruwa',184,380,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('nuwara','sigiriya',162,340,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('nuwara','trinco',250,500,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('nuwara','udawalawe',152,320,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('nuwara','yala',170,340,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('polonnaruwa','sigiriya',53,90,'research','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('polonnaruwa','trinco',105,160,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('polonnaruwa','udawalawe',260,410,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('polonnaruwa','yala',256,400,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('sigiriya','trinco',95,150,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('sigiriya','udawalawe',274,390,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('sigiriya','yala',288,460,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('trinco','udawalawe',363,520,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('trinco','yala',345,530,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
INSERT INTO "road_legs" ("a","b","km","minutes","source","measured_on") VALUES ('udawalawe','yala',93,170,'map','2026-12-06') ON CONFLICT ("a","b") DO UPDATE SET "km" = EXCLUDED."km", "minutes" = EXCLUDED."minutes", "source" = EXCLUDED."source", "measured_on" = EXCLUDED."measured_on";
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 7, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 20 WHERE "id" = 'adams';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 146, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 190 WHERE "id" = 'adams-peak';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 139, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 110 WHERE "id" = 'anawilundawa-birdwatching';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 12, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 20 WHERE "id" = 'anuradhapura';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'arugam', "drive_minutes" = 10 WHERE "id" = 'arugam-bay-surf';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 100, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 80 WHERE "id" = 'aukana';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 0, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 0 WHERE "id" = 'ayurveda';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 0, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 0 WHERE "id" = 'balloon';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 194, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 150 WHERE "id" = 'batticaloa-lagoon';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 61, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 50 WHERE "id" = 'bentota-watersports';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 75, "km_checked_at" = '2026-12-06', "drive_stop" = 'yala', "drive_minutes" = 80 WHERE "id" = 'bundala';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 80, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'coast-train-colombo-galle';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 10 WHERE "id" = 'coconut-tree-hill';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 81, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'colombo-cooking-class';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 83, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'colombo-national-museum';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 84, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'colombo-street-food-tour';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 81, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'colombo-tuk-tuk-tour';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 1, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 10 WHERE "id" = 'cook';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 81, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'cycling-colombo-countryside';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 38, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 40 WHERE "id" = 'dambulla';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 509, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 540 WHERE "id" = 'delft-nainativu-islands';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 25, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 30 WHERE "id" = 'elephant-ride';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 11, "km_checked_at" = '2026-12-06', "drive_stop" = 'arugam', "drive_minutes" = 20 WHERE "id" = 'elephant-rock-muhudu';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 31, "km_checked_at" = '2026-12-06', "drive_stop" = 'udawalawe', "drive_minutes" = 40 WHERE "id" = 'elephant-transit-home';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 6, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 10 WHERE "id" = 'ella-cooking';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 10 WHERE "id" = 'ella-rock';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 6, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 10 WHERE "id" = 'ella-zipline';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 10 WHERE "id" = 'esala-perahera';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 33, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 40 WHERE "id" = 'falls';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 155, "km_checked_at" = '2026-12-06', "drive_stop" = 'arugam', "drive_minutes" = 130 WHERE "id" = 'gal-oya-boat-safari';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 2, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 10 WHERE "id" = 'galle';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 81, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'gangaramaya-temple';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 8, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 20 WHERE "id" = 'gregory-lake';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 2, "km_checked_at" = '2026-12-06', "drive_stop" = 'hikkaduwa', "drive_minutes" = 10 WHERE "id" = 'hikkaduwa-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 67, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 50 WHERE "id" = 'hiriketiya';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 8, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 20 WHERE "id" = 'homestay';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 63, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 90 WHERE "id" = 'horton-plains';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 30, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 30 WHERE "id" = 'hurulu';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 408, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 290 WHERE "id" = 'jaffna-city-temples';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 413, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 290 WHERE "id" = 'jaffna-food';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 227, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 180 WHERE "id" = 'kalpitiya-dolphins';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 245, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 200 WHERE "id" = 'kalpitiya-kitesurfing';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 10 WHERE "id" = 'kandy-dance-show';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 13, "km_checked_at" = '2026-12-06', "drive_stop" = 'trinco', "drive_minutes" = 20 WHERE "id" = 'kanniya-hot-springs';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 74, "km_checked_at" = '2026-12-06', "drive_stop" = 'yala', "drive_minutes" = 70 WHERE "id" = 'kataragama';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 74, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 70 WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 126, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 150 WHERE "id" = 'kitulgala-canyoning';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 83, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 130 WHERE "id" = 'knuckles-trek';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 43, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 40 WHERE "id" = 'koggala-kayak';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 7, "km_checked_at" = '2026-12-06', "drive_stop" = 'trinco', "drive_minutes" = 10 WHERE "id" = 'koneswaram-temple';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 43, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 40 WHERE "id" = 'kosgoda-turtles';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 92, "km_checked_at" = '2026-12-06', "drive_stop" = 'yala', "drive_minutes" = 180 WHERE "id" = 'kumana-safari';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 61, "km_checked_at" = '2026-12-06', "drive_stop" = 'arugam', "drive_minutes" = 80 WHERE "id" = 'lahugala-elephants';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 50, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 90 WHERE "id" = 'lipton-seat';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 79, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 60 WHERE "id" = 'lotus-tower';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 50, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 50 WHERE "id" = 'lunuganga';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 36, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 30 WHERE "id" = 'madu-river';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 215, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 180 WHERE "id" = 'mannar-baobab-adams-bridge';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 36, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 40 WHERE "id" = 'mihintale';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 37, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 30 WHERE "id" = 'minneriya';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 34, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 30 WHERE "id" = 'namal-uyana';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 16, "km_checked_at" = '2026-12-06', "drive_stop" = 'airport', "drive_minutes" = 20 WHERE "id" = 'negombo-lagoon-catamaran';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 29, "km_checked_at" = '2026-12-06', "drive_stop" = 'trinco', "drive_minutes" = 30 WHERE "id" = 'nilaveli-marble-beach';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 7, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 20 WHERE "id" = 'nine-arches';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 143, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 110 WHERE "id" = 'pasikudah-water-sports';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 13, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 20 WHERE "id" = 'peradeniya-gardens';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 5, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 10 WHERE "id" = 'pidurangala';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 28, "km_checked_at" = '2026-12-06', "drive_stop" = 'trinco', "drive_minutes" = 30 WHERE "id" = 'pigeon-island-snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 79, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 100 WHERE "id" = 'pinnawala';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 0, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 0 WHERE "id" = 'polonnaruwa';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 149, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 180 WHERE "id" = 'rafting';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 231, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 140 WHERE "id" = 'ratnapura-gem-mining';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 9, "km_checked_at" = '2026-12-06', "drive_stop" = 'ella', "drive_minutes" = 20 WHERE "id" = 'ravana-falls';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 107, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 70 WHERE "id" = 'rekawa-turtle-watch';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 64, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 80 WHERE "id" = 'ritigala';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 4, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 10 WHERE "id" = 'secret-beach';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 0, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 0 WHERE "id" = 'sigiriya';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 185, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 140 WHERE "id" = 'sinharaja';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 1, "km_checked_at" = '2026-12-06', "drive_stop" = 'hikkaduwa', "drive_minutes" = 10 WHERE "id" = 'snorkel';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 0, "km_checked_at" = '2026-12-06', "drive_stop" = 'hikkaduwa', "drive_minutes" = 0 WHERE "id" = 'south-diving';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 52, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 80 WHERE "id" = 'spice-garden-matale';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 28, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 20 WHERE "id" = 'stilt-fishermen';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 8, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 20 WHERE "id" = 'tea';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 8, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 20 WHERE "id" = 'tea-plucking';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 14, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 20 WHERE "id" = 'thalpe-yoga';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 3, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 10 WHERE "id" = 'tooth';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 56, "km_checked_at" = '2026-12-06', "drive_stop" = 'nuwara', "drive_minutes" = 110 WHERE "id" = 'train';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 6, "km_checked_at" = '2026-12-06', "drive_stop" = 'trinco', "drive_minutes" = 10 WHERE "id" = 'trinco-whales';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 13, "km_checked_at" = '2026-12-06', "drive_stop" = 'elpitiya', "drive_minutes" = 20 WHERE "id" = 'tube';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 4, "km_checked_at" = '2026-12-06', "drive_stop" = 'udawalawe', "drive_minutes" = 10 WHERE "id" = 'udawalawe';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 4, "km_checked_at" = '2026-12-06', "drive_stop" = 'kandy', "drive_minutes" = 10 WHERE "id" = 'udawattakele';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 13, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 20 WHERE "id" = 'unawatuna-jungle-beach';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 13, "km_checked_at" = '2026-12-06', "drive_stop" = 'galle', "drive_minutes" = 20 WHERE "id" = 'unawatuna-nights';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 203, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 170 WHERE "id" = 'vankalai-flamingos';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 25, "km_checked_at" = '2026-12-06', "drive_stop" = 'sigiriya', "drive_minutes" = 30 WHERE "id" = 'village';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 212, "km_checked_at" = '2026-12-06', "drive_stop" = 'polonnaruwa', "drive_minutes" = 230 WHERE "id" = 'wasgamuwa';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 11, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 10 WHERE "id" = 'weligama-surf';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 1, "km_checked_at" = '2026-12-06', "drive_stop" = 'mirissa', "drive_minutes" = 10 WHERE "id" = 'whales';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 233, "km_checked_at" = '2026-12-06', "drive_stop" = 'anuradhapura', "drive_minutes" = 260 WHERE "id" = 'wilpattu-leopard-safari';
--> statement-breakpoint
UPDATE "experiences" SET "km_from_stay" = 29, "km_checked_at" = '2026-12-06', "drive_stop" = 'yala', "drive_minutes" = 60 WHERE "id" = 'yala';
