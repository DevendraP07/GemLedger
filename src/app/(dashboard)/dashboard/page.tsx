"use client";

import {
	AlertTriangle,
	ArrowRight,
	Package,
	Plus,
	Receipt,
	TrendingUp,
	Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function DashboardPage() {
	const { data: stats, isLoading: statsLoading } =
		api.reports.dashboardStats.useQuery();
	const { data: goldRates, isLoading: goldLoading } =
		api.goldRate.getLatest.useQuery();
	const { data: lowStock } = api.inventory.lowStockItems.useQuery();
	const { data: recentBills } = api.billing.list.useQuery({
		limit: 5,
		page: 1,
	});

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Dashboard</h1>
					<p className="text-[#888] text-sm">Your shop overview at a glance</p>
				</div>
				<Button asChild className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]">
					<Link href="/billing/new">
						<Plus className="mr-2" size={16} /> New Bill
					</Link>
				</Button>
			</div>

			{/* Gold Rate Banner */}
			<div className="rounded-2xl bg-gradient-to-r from-[#5c1f2e] to-[#7a2940] p-5 text-white shadow-lg">
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div>
						<p className="font-semibold text-white/60 text-xs uppercase tracking-wider">
							Today's Gold Rates
						</p>
						<p className="mt-1 text-white/50 text-xs">
							Last updated:{" "}
							{goldRates?.["22k"]
								? new Date(goldRates["22k"].effectiveDate).toLocaleTimeString(
										"en-IN",
										{
											hour: "2-digit",
											minute: "2-digit",
										},
									)
								: "—"}
						</p>
					</div>
					<div className="flex gap-6">
						{(["24k", "22k", "18k"] as const).map((k) => (
							<div className="text-center" key={k}>
								<p className="font-semibold text-white/60 text-xs uppercase">
									{k}
								</p>
								{goldLoading ? (
									<Skeleton className="mt-1 h-7 w-24 bg-white/10" />
								) : (
									<p className="mt-1 font-extrabold text-2xl">
										₹
										{goldRates?.[k]
											? Number(goldRates[k]?.ratePerGram).toLocaleString(
													"en-IN",
												)
											: "—"}
										<span className="font-normal text-white/60 text-xs">
											/gm
										</span>
									</p>
								)}
							</div>
						))}
					</div>
					<Button
						asChild
						className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
						size="sm"
					>
						<Link href="/gold-rates">Update Rates</Link>
					</Button>
				</div>
			</div>

			{/* Stat Cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{[
					{
						label: "Today's Bills",
						value: statsLoading ? null : String(stats?.today.bills ?? 0),
						sub: statsLoading
							? null
							: `₹${Number(stats?.today.revenue ?? 0).toLocaleString("en-IN")} revenue`,
						icon: <Receipt size={20} />,
						color: "text-[#5c1f2e]",
						bg: "bg-rose-50",
						iconBg: "bg-[#5c1f2e]",
					},
					{
						label: "Monthly Revenue",
						value: statsLoading
							? null
							: `₹${Number(stats?.month.revenue ?? 0).toLocaleString("en-IN")}`,
						sub: statsLoading
							? null
							: `${stats?.month.bills ?? 0} bills this month`,
						icon: <TrendingUp size={20} />,
						color: "text-amber-700",
						bg: "bg-amber-50",
						iconBg: "bg-amber-600",
					},
					{
						label: "Total Customers",
						value: statsLoading ? null : String(stats?.totalCustomers ?? 0),
						sub: "Registered customers",
						icon: <Users size={20} />,
						color: "text-blue-700",
						bg: "bg-blue-50",
						iconBg: "bg-blue-600",
					},
					{
						label: "Inventory Items",
						value: statsLoading ? null : String(stats?.totalProducts ?? 0),
						sub: statsLoading
							? null
							: `${stats?.lowStockCount ?? 0} low stock alerts`,
						icon: <Package size={20} />,
						color: "text-emerald-700",
						bg: "bg-emerald-50",
						iconBg: "bg-emerald-600",
					},
				].map((s) => (
					<Card
						className="border-black/[0.07] shadow-sm transition-shadow hover:shadow-md"
						key={s.label}
					>
						<CardContent className="pt-5">
							<div className="flex items-start justify-between">
								<div>
									<p className="font-medium text-[#888] text-xs">{s.label}</p>
									{s.value === null ? (
										<Skeleton className="mt-2 h-8 w-24" />
									) : (
										<p className={`mt-1 font-extrabold text-2xl ${s.color}`}>
											{s.value}
										</p>
									)}
									{s.sub === null ? (
										<Skeleton className="mt-1 h-4 w-32" />
									) : (
										<p className="mt-1 text-[#888] text-xs">{s.sub}</p>
									)}
								</div>
								<div
									className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.iconBg} text-white`}
								>
									{s.icon}
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Recent Bills */}
				<div className="lg:col-span-2">
					<Card className="border-black/[0.07]">
						<CardHeader className="flex flex-row items-center justify-between pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-base">
								Recent Bills
							</CardTitle>
							<Button
								asChild
								className="text-[#5c1f2e] hover:text-[#7a2940]"
								size="sm"
								variant="ghost"
							>
								<Link className="flex items-center gap-1" href="/billing">
									View all <ArrowRight size={14} />
								</Link>
							</Button>
						</CardHeader>
						<CardContent className="space-y-2">
							{recentBills?.items.length === 0 && (
								<p className="py-8 text-center text-[#888] text-sm">
									No bills yet. Generate your first bill.
								</p>
							)}
							{recentBills?.items.map((b) => (
								<div
									className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-3"
									key={b.id}
								>
									<div>
										<p className="font-semibold text-[#1a0a0e] text-sm">
											{b.invoiceNumber}
										</p>
										<p className="text-[#888] text-xs">
											{new Date(b.createdAt).toLocaleDateString("en-IN")}
										</p>
									</div>
									<div className="flex items-center gap-3">
										<p className="font-bold text-[#5c1f2e] text-sm">
											₹{Number(b.totalAmount).toLocaleString("en-IN")}
										</p>
										<Badge
											className={
												b.paymentStatus === "paid"
													? "bg-green-100 text-green-700"
													: "bg-yellow-100 text-yellow-700"
											}
											variant="secondary"
										>
											{b.paymentStatus}
										</Badge>
									</div>
								</div>
							))}
						</CardContent>
					</Card>
				</div>

				{/* Low Stock Alerts */}
				<div>
					<Card className="border-black/[0.07]">
						<CardHeader className="flex flex-row items-center justify-between pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-base">
								Low Stock Alerts
							</CardTitle>
							{(lowStock?.length ?? 0) > 0 && (
								<Badge className="bg-red-100 text-red-700">
									{lowStock?.length}
								</Badge>
							)}
						</CardHeader>
						<CardContent className="space-y-2">
							{lowStock?.length === 0 && (
								<p className="py-8 text-center text-[#888] text-sm">
									All items well stocked ✓
								</p>
							)}
							{lowStock?.slice(0, 5).map((item) => (
								<div
									className="flex items-center gap-3 rounded-lg bg-[#faf8f5] px-3 py-2.5"
									key={item.id}
								>
									<AlertTriangle
										className={
											item.stockStatus === "out_of_stock"
												? "text-red-500"
												: "text-amber-500"
										}
										size={14}
									/>
									<div className="min-w-0 flex-1">
										<p className="truncate font-medium text-[#1a0a0e] text-sm">
											{item.name}
										</p>
										<p className="text-[#888] text-xs capitalize">
											{item.category} · {item.stockQty} left
										</p>
									</div>
									<Badge
										className={
											item.stockStatus === "out_of_stock"
												? "bg-red-100 text-[10px] text-red-700"
												: "bg-amber-100 text-[10px] text-amber-700"
										}
										variant="secondary"
									>
										{item.stockStatus === "out_of_stock" ? "Out" : "Low"}
									</Badge>
								</div>
							))}
							{(lowStock?.length ?? 0) > 0 && (
								<Button
									asChild
									className="mt-1 w-full text-[#5c1f2e] hover:text-[#7a2940]"
									size="sm"
									variant="ghost"
								>
									<Link href="/inventory">View inventory →</Link>
								</Button>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
