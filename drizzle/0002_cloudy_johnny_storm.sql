CREATE TABLE "order_intents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event" text NOT NULL,
	"item_count" integer NOT NULL,
	"total_cents" integer NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_intents_event_check" CHECK ("order_intents"."event" in ('cart_validated', 'whatsapp_click')),
	CONSTRAINT "order_intents_item_count_positive" CHECK ("order_intents"."item_count" >= 1),
	CONSTRAINT "order_intents_total_non_negative" CHECK ("order_intents"."total_cents" >= 0),
	CONSTRAINT "order_intents_currency_usd" CHECK ("order_intents"."currency" = 'USD')
);
--> statement-breakpoint
CREATE INDEX "order_intents_created_at_idx" ON "order_intents" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "order_intents_event_created_at_idx" ON "order_intents" USING btree ("event","created_at");