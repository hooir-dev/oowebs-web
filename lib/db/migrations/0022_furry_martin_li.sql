ALTER TYPE "public"."provider" ADD VALUE 'paypal';--> statement-breakpoint
ALTER TABLE "credit_logs" RENAME COLUMN "one_time_balance_after" TO "one_time_credits_snapshot";--> statement-breakpoint
ALTER TABLE "credit_logs" RENAME COLUMN "subscription_balance_after" TO "subscription_credits_snapshot";--> statement-breakpoint
ALTER TABLE "pricing_plans" ADD COLUMN "paypal_plan_id" varchar(255);--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "paypal_payer_id" text;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_paypal_payer_id_unique" UNIQUE("paypal_payer_id");