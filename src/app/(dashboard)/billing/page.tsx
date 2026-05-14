"use client";

import {
	Eye,
	MoreHorizontal,
	Plus,
	Receipt,
	Search,
	XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { api } from "@/trpc/react";

export default function BillingPage() {
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("all");
	const [paymentMethod, setPaymentMethod] = useState("all");
	const [page, setPage] = useState(1);

	const utils = api.useUtils();

	const { data, isLoading } = api.billing.list.useQuery({
		search: search || undefined,
		status:
			status !== "all"
				? (status as "draft" | "completed" | "cancelled")
				: undefined,
		paymentMethod:
			paymentMethod !== "all"
				? (paymentMethod as "cash" | "card" | "upi" | "other")
				: undefined,
		page,
		limit: 15,
	});

	const { data: dailySummary } = api.billing.dailySummary.useQuery({});

	const cancelMutation = api.billing.cancel.useMutation({
		onSuccess: () => {
			toast.success("Bill cancelled");
			void utils.billing.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const statusBadge = (status: string) => {
		if (status === "completed") return "bg-green-100 text-green-700";
		if (status === "cancelled") return "bg-red-100 text-red-700";
		return "bg-yellow-100 text-yellow-700";
	};

	const paymentBadge = (method: string) => {
		if (method === "cash") return "bg-emerald-100 text-emerald-700";
		if (method === "card") return "bg-blue-100 text-blue-700";
		if (method === "upi") return "bg-purple-100 text-purple-700";
		return "bg-gray-100 text-gray-700";
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Billing</h1>
					<p className="text-[#888] text-sm">Manage all bills and invoices</p>
				</div>
				<Button asChild className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]">
					<Link href="/billing/new">
						<Plus className="mr-2" size={16} /> New Bill
					</Link>
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{[
					{
						label: "Today's Bills",
						value: String(dailySummary?.billCount ?? 0),
						icon: <Receipt size={18} />,
						color: "text-[#5c1f2e]",
						bg: "bg-rose-50",
						iconBg: "bg-[#5c1f2e]",
					},
					{
						label: "Today's Revenue",
						value: `₹${Number(dailySummary?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
						icon: "₹",
						color: "text-amber-700",
						bg: "bg-amber-50",
						iconBg: "bg-amber-600",
					},
					{
						label: "Total Bills",
						value: String(data?.total ?? 0),
						icon: <Receipt size={18} />,
						color: "text-blue-700",
						bg: "bg-blue-50",
						iconBg: "bg-blue-600",
					},
				].map((s) => (
					<Card className="border-black/[0.07]" key={s.label}>
						<CardContent className="flex items-center gap-4 pt-5">
							<div
								className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.iconBg} font-bold text-sm text-white`}
							>
								{s.icon}
							</div>
							<div>
								<p className="text-[#888] text-xs">{s.label}</p>
								<p className={`font-extrabold text-xl ${s.color}`}>{s.value}</p>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Filters */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex flex-wrap items-center gap-3 pt-4">
					<div className="relative min-w-48 flex-1">
						<Search
							className="absolute top-1/2 left-3 -translate-y-1/2 text-[#aaa]"
							size={15}
						/>
						<Input
							className="pl-9"
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(1);
							}}
							placeholder="Search invoice number..."
							value={search}
						/>
					</div>
					<Select
						onValueChange={(v) => {
							setStatus(v);
							setPage(1);
						}}
						value={status}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Status" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Status</SelectItem>
							<SelectItem value="completed">Completed</SelectItem>
							<SelectItem value="draft">Draft</SelectItem>
							<SelectItem value="cancelled">Cancelled</SelectItem>
						</SelectContent>
					</Select>
					<Select
						onValueChange={(v) => {
							setPaymentMethod(v);
							setPage(1);
						}}
						value={paymentMethod}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Payment" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Methods</SelectItem>
							<SelectItem value="cash">Cash</SelectItem>
							<SelectItem value="card">Card</SelectItem>
							<SelectItem value="upi">UPI</SelectItem>
							<SelectItem value="other">Other</SelectItem>
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			{/* Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Bills ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-4">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Invoice #</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Amount</TableHead>
								<TableHead>GST</TableHead>
								<TableHead>Payment</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["b1", "b2", "b3", "b4", "b5", "b6"].map((k) => (
									<TableRow key={k}>
										{["a", "b", "c", "d", "e", "f", "g"].map((j) => (
											<TableCell key={j}>
												<Skeleton className="h-4 w-full" />
											</TableCell>
										))}
									</TableRow>
								))}
							{!isLoading && data?.items.length === 0 && (
								<TableRow>
									<TableCell
										className="py-12 text-center text-[#888] text-sm"
										colSpan={7}
									>
										No bills found.{" "}
										<Link
											className="font-medium text-[#5c1f2e] hover:underline"
											href="/billing/new"
										>
											Generate your first bill
										</Link>
									</TableCell>
								</TableRow>
							)}
							{data?.items.map((bill) => (
								<TableRow key={bill.id}>
									<TableCell className="font-semibold text-[#1a0a0e]">
										{bill.invoiceNumber}
									</TableCell>
									<TableCell className="text-[#666]">
										{new Date(bill.createdAt).toLocaleDateString("en-IN")}
									</TableCell>
									<TableCell className="font-bold text-[#5c1f2e]">
										₹{Number(bill.totalAmount).toLocaleString("en-IN")}
									</TableCell>
									<TableCell className="text-[#666]">
										₹{Number(bill.gstAmount).toLocaleString("en-IN")}
									</TableCell>
									<TableCell>
										<Badge className={paymentBadge(bill.paymentMethod)}>
											{bill.paymentMethod.toUpperCase()}
										</Badge>
									</TableCell>
									<TableCell>
										<Badge className={statusBadge(bill.status)}>
											{bill.status}
										</Badge>
									</TableCell>
									<TableCell className="text-right">
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button className="h-8 w-8" size="icon" variant="ghost">
													<MoreHorizontal size={16} />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent align="end">
												<DropdownMenuItem asChild>
													<Link
														className="flex items-center gap-2"
														href={`/billing/${bill.id}`}
													>
														<Eye size={14} /> View Invoice
													</Link>
												</DropdownMenuItem>
												{bill.status !== "cancelled" && (
													<DropdownMenuItem
														className="text-red-600"
														onClick={() => {
															if (confirm("Cancel this bill?"))
																cancelMutation.mutate({ id: bill.id });
														}}
													>
														<XCircle className="mr-2" size={14} /> Cancel Bill
													</DropdownMenuItem>
												)}
											</DropdownMenuContent>
										</DropdownMenu>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>

					{(data?.total ?? 0) > 15 && (
						<div className="mt-4 flex items-center justify-between text-[#888] text-sm">
							<p>
								Showing {(page - 1) * 15 + 1}–
								{Math.min(page * 15, data?.total ?? 0)} of {data?.total}
							</p>
							<div className="flex gap-2">
								<Button
									disabled={page === 1}
									onClick={() => setPage((p) => p - 1)}
									size="sm"
									variant="outline"
								>
									Previous
								</Button>
								<Button
									disabled={page * 15 >= (data?.total ?? 0)}
									onClick={() => setPage((p) => p + 1)}
									size="sm"
									variant="outline"
								>
									Next
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
