"use client";

import { RefreshCw, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const KARATS = ["24k", "22k", "18k"] as const;
type Karat = (typeof KARATS)[number];

export default function GoldRatesPage() {
	const utils = api.useUtils();
	const { data: latest, isLoading } = api.goldRate.getLatest.useQuery();
	const [rates, setRates] = useState<Record<Karat, string>>({
		"24k": "",
		"22k": "",
		"18k": "",
	});
	const [historyKarat, setHistoryKarat] = useState<Karat>("22k");

	const { data: history } = api.goldRate.history.useQuery({
		karat: historyKarat,
		limit: 15,
	});

	const bulkUpdateMutation = api.goldRate.bulkUpdate.useMutation({
		onSuccess: () => {
			toast.success("Gold rates updated successfully");
			setRates({ "24k": "", "22k": "", "18k": "" });
			void utils.goldRate.getLatest.invalidate();
			void utils.goldRate.history.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const handleUpdate = () => {
		const updates = KARATS.filter((k) => rates[k]).map((k) => ({
			karat: k,
			ratePerGram: rates[k],
		}));
		if (updates.length === 0) {
			toast.error("Enter at least one rate");
			return;
		}
		bulkUpdateMutation.mutate({ rates: updates });
	};

	return (
		<div className="space-y-6">
			<div>
				<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Gold Rates</h1>
				<p className="text-[#888] text-sm">
					Manage daily gold rates for billing calculations
				</p>
			</div>

			{/* Current Rates */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{KARATS.map((k) => (
					<Card
						className="border-[#c9a84c]/30 bg-gradient-to-br from-amber-50 to-white"
						key={k}
					>
						<CardContent className="pt-5">
							<div className="flex items-start justify-between">
								<div>
									<p className="font-semibold text-[#888] text-xs uppercase tracking-wider">
										{k.toUpperCase()} Gold
									</p>
									{isLoading ? (
										<Skeleton className="mt-2 h-9 w-32" />
									) : (
										<p className="mt-1 font-extrabold text-3xl text-[#5c1f2e]">
											{latest?.[k]
												? `₹${Number(latest[k]?.ratePerGram).toLocaleString("en-IN")}`
												: "—"}
										</p>
									)}
									<p className="mt-1 text-[#888] text-xs">per gram</p>
								</div>
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9a84c]/20">
									<TrendingUp className="text-[#c9a84c]" size={18} />
								</div>
							</div>
							{latest?.[k] && (
								<p className="mt-3 text-[#888] text-xs">
									Updated:{" "}
									{new Date(latest[k]?.effectiveDate).toLocaleString("en-IN", {
										day: "numeric",
										month: "short",
										hour: "2-digit",
										minute: "2-digit",
									})}
								</p>
							)}
						</CardContent>
					</Card>
				))}
			</div>

			{/* Update Rates */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Update Today's Rates
					</CardTitle>
					<p className="text-[#888] text-xs">
						Leave blank to keep existing rate for that karat
					</p>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						{KARATS.map((k) => (
							<div className="space-y-1.5" key={k}>
								<Label>{k.toUpperCase()} Gold Rate (₹/gram)</Label>
								<Input
									onChange={(e) =>
										setRates((p) => ({ ...p, [k]: e.target.value }))
									}
									placeholder={
										latest?.[k]
											? `Current: ${Number(latest[k]?.ratePerGram).toLocaleString("en-IN")}`
											: "Enter rate"
									}
									type="number"
									value={rates[k]}
								/>
							</div>
						))}
					</div>
					<Button
						className="mt-5 bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
						disabled={bulkUpdateMutation.isPending}
						onClick={handleUpdate}
					>
						<RefreshCw className="mr-2" size={15} />
						{bulkUpdateMutation.isPending ? "Updating..." : "Update Rates"}
					</Button>
				</CardContent>
			</Card>

			{/* Rate History */}
			<Card className="border-black/[0.07]">
				<CardHeader className="flex flex-row items-center justify-between pb-3">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Rate History
					</CardTitle>
					<div className="flex gap-2">
						{KARATS.map((k) => (
							<Button
								className={historyKarat === k ? "bg-[#5c1f2e] text-white" : ""}
								key={k}
								onClick={() => setHistoryKarat(k)}
								size="sm"
								variant={historyKarat === k ? "default" : "outline"}
							>
								{k.toUpperCase()}
							</Button>
						))}
					</div>
				</CardHeader>
				<CardContent>
					{history?.length === 0 && (
						<p className="py-8 text-center text-[#888] text-sm">
							No rate history yet.
						</p>
					)}
					<div className="space-y-1">
						{history?.map((r, idx) => (
							<div key={r.id}>
								<div className="flex items-center justify-between py-3">
									<div>
										<p className="font-semibold text-[#1a0a0e] text-sm">
											₹{Number(r.ratePerGram).toLocaleString("en-IN")}/gram
										</p>
										<p className="text-[#888] text-xs">
											{new Date(r.effectiveDate).toLocaleString("en-IN", {
												day: "numeric",
												month: "long",
												year: "numeric",
												hour: "2-digit",
												minute: "2-digit",
											})}
										</p>
									</div>
									{idx === 0 && (
										<span className="rounded-full bg-green-100 px-2.5 py-1 font-semibold text-green-700 text-xs">
											Current
										</span>
									)}
								</div>
								{idx < (history?.length ?? 0) - 1 && <Separator />}
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
