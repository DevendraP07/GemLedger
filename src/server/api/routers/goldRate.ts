import { createId } from "@paralleldrive/cuid2";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import { goldRate } from "@/server/db/schema";

export const goldRateRouter = createTRPCRouter({
	// ── GET LATEST RATES (all karats) ──
	getLatest: protectedProcedure.query(async ({ ctx }) => {
		const karats = ["24k", "22k", "18k"] as const;
		const results = await Promise.all(
			karats.map((k) =>
				ctx.db
					.select()
					.from(goldRate)
					.where(eq(goldRate.karat, k))
					.orderBy(desc(goldRate.effectiveDate))
					.limit(1),
			),
		);
		return {
			"24k": results[0]?.[0] ?? null,
			"22k": results[1]?.[0] ?? null,
			"18k": results[2]?.[0] ?? null,
		};
	}),

	// ── GET HISTORY FOR A KARAT ──
	history: protectedProcedure
		.input(
			z.object({
				karat: z.enum(["24k", "22k", "18k"]),
				limit: z.number().min(1).max(100).default(30),
			}),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db
				.select()
				.from(goldRate)
				.where(eq(goldRate.karat, input.karat))
				.orderBy(desc(goldRate.effectiveDate))
				.limit(input.limit);
		}),

	// ── UPDATE GOLD RATE ──
	update: adminProcedure
		.input(
			z.object({
				karat: z.enum(["24k", "22k", "18k"]),
				ratePerGram: z.string().min(1),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			await ctx.db.insert(goldRate).values({
				id,
				karat: input.karat,
				ratePerGram: input.ratePerGram,
				effectiveDate: new Date(),
				updatedById: ctx.session.user.id,
			});
			return { id };
		}),

	// ── BULK UPDATE (all karats at once) ──
	bulkUpdate: adminProcedure
		.input(
			z.object({
				rates: z.array(
					z.object({
						karat: z.enum(["24k", "22k", "18k"]),
						ratePerGram: z.string(),
					}),
				),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const now = new Date();
			await ctx.db.insert(goldRate).values(
				input.rates.map((r) => ({
					id: createId(),
					karat: r.karat,
					ratePerGram: r.ratePerGram,
					effectiveDate: now,
					updatedById: ctx.session.user.id,
				})),
			);
			return { success: true };
		}),
});
