ALTER TABLE "product_images" ADD COLUMN "mime_type" text;--> statement-breakpoint
ALTER TABLE "product_images" ADD COLUMN "data" "bytea";--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_mime_type_check" CHECK ("product_images"."mime_type" is null or "product_images"."mime_type" = 'image/jpeg');--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_upload_data_check" CHECK (("product_images"."data" is null) = ("product_images"."mime_type" is null));