import "@/styles/globals.css";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { TRPCReactProvider } from "@/trpc/react";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
	title: "GemLedger — Jewellery Shop Billing & Inventory",
	description:
		"Complete billing and inventory management system for jewellery shops. Manage gold rates, stock, invoices and reports in real-time.",
	icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html className={cn("font-sans", geist.variable)} lang="en">
			<body>
				<TRPCReactProvider>
					<TooltipProvider>
						{children}
						<Toaster position="top-right" richColors />
					</TooltipProvider>
				</TRPCReactProvider>
			</body>
		</html>
	);
}
