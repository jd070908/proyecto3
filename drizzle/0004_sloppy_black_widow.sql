ALTER TABLE "brands" ADD COLUMN "logo_mime_type" text;--> statement-breakpoint
ALTER TABLE "brands" ADD COLUMN "logo_data" "bytea";--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_logo_mime_type_check" CHECK ("brands"."logo_mime_type" is null or "brands"."logo_mime_type" = 'image/webp');--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_logo_upload_data_check" CHECK (("brands"."logo_data" is null) = ("brands"."logo_mime_type" is null));