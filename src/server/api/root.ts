import { billingRouter } from "@/server/api/routers/billing";
import { customerRouter } from "@/server/api/routers/customer";
import { goldRateRouter } from "@/server/api/routers/goldRate";
import { inventoryRouter } from "@/server/api/routers/inventory";
import { notificationRouter } from "@/server/api/routers/notification";
import { reportsRouter } from "@/server/api/routers/reports";
import { supplierRouter } from "@/server/api/routers/supplier";
import { usersRouter } from "@/server/api/routers/users";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
	inventory: inventoryRouter,
	goldRate: goldRateRouter,
	customer: customerRouter,
	billing: billingRouter,
	supplier: supplierRouter,
	reports: reportsRouter,
	notification: notificationRouter,
	users: usersRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
