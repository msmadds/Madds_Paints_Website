CREATE TYPE "public"."payment_plan_status" AS ENUM('active', 'returned');--> statement-breakpoint
CREATE TABLE "payment_plan_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"plan_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"paid_on" date NOT NULL,
	"method" varchar(60) DEFAULT '' NOT NULL,
	"note" varchar(300) DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid,
	"artwork_title" varchar(200) NOT NULL,
	"client_name" varchar(160) NOT NULL,
	"client_contact" varchar(200) DEFAULT '' NOT NULL,
	"price" integer NOT NULL,
	"currency" varchar(3) DEFAULT 'TZS' NOT NULL,
	"terms" varchar(200) DEFAULT '' NOT NULL,
	"handed_over_on" date,
	"due_on" date,
	"status" "payment_plan_status" DEFAULT 'active' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "payment_plan_payments" ADD CONSTRAINT "payment_plan_payments_plan_id_payment_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."payment_plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_plans" ADD CONSTRAINT "payment_plans_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_plan_payments_plan_idx" ON "payment_plan_payments" USING btree ("plan_id");--> statement-breakpoint
CREATE INDEX "payment_plans_artwork_idx" ON "payment_plans" USING btree ("artwork_id");--> statement-breakpoint
CREATE INDEX "payment_plans_status_idx" ON "payment_plans" USING btree ("status");