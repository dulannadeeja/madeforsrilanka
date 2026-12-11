-- Real closed seasons only (decisions.md 2026-12-05 and 2026-12-11): Kaudulla's elephants Aug–Dec, Kalpitiya kitesurfing not in April or November.
UPDATE "experiences" SET "months" = ARRAY[7,8,9,10,11]::smallint[], "off_note" = 'Elephants gather here about August to December. In other months the herds spread out.' WHERE "id" = 'kaudulla';
--> statement-breakpoint
UPDATE "experiences" SET "months" = ARRAY[11,0,1,2,4,5,6,7,8,9]::smallint[], "off_note" = 'Too little wind in April and November.' WHERE "id" = 'kalpitiya-kitesurfing';
