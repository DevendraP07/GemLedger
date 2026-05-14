"use client";

import { ArrowLeft, Download, Printer } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function BillDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const { data: bill, isLoading } = api.billing.getById.useQuery({ id });

	const handlePrint = () => window.print();

	if (isLoading) {
		return (
			<div className="space-y-4">
				<Skeleton className="h-10 w-48" />
				<Skeleton className="h-96 w-full" />
			</div>
		);
	}

	if (!bill)
		return <div className="py-20 text-center text-[#888]">Bill not found.</div>;

	const statusColor =
		bill.status === "completed"
			? "bg-green-100 text-green-700"
			: bill.status === "cancelled"
				? "bg-red-100 text-red-700"
				: "bg-yellow-100 text-yellow-700";

	return (
		<div className="space-y-6">
			{/* Actions */}
			<div className="flex items-center justify-between print:hidden">
				<Button asChild size="sm" variant="ghost">
					<Link href="/billing">
						<ArrowLeft className="mr-1" size={16} /> Back to Bills
					</Link>
				</Button>
				<div className="flex gap-2">
					<Button onClick={handlePrint} variant="outline">
						<Printer className="mr-2" size={16} /> Print
					</Button>
					<Button onClick={handlePrint} variant="outline">
						<Download className="mr-2" size={16} /> Download PDF
					</Button>
				</div>
			</div>

			{/* Invoice */}
			<div className="mx-auto max-w-3xl rounded-2xl border border-black/[0.08] bg-white p-8 shadow-sm print:border-none print:shadow-none">
				{/* Invoice Header */}
				<div className="flex items-start justify-between">
					<div>
						<div className="flex items-center gap-2.5">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5c1f2e]">
								<span className="font-extrabold text-sm text-white">GL</span>
							</div>
							<div>
								<h2 className="font-extrabold text-[#1a0a0e] text-lg">
									GemLedger
								</h2>
								<p className="text-[#888] text-xs">
									Jewellery Shop Billing System
								</p>
							</div>
						</div>
					</div>
					<div className="text-right">
						<p className="font-extrabold text-2xl text-[#5c1f2e]">INVOICE</p>
						<p className="mt-1 font-semibold text-[#1a0a0e] text-sm">
							{bill.invoiceNumber}
						</p>
						<p className="text-[#888] text-xs">
							{new Date(bill.createdAt).toLocaleDateString("en-IN", {
								day: "numeric",
								month: "long",
								year: "numeric",
							})}
						</p>
						<Badge className={`mt-2 ${statusColor}`}>
							{bill.status.toUpperCase()}
						</Badge>
					</div>
				</div>

				<Separator className="my-6" />

				{/* Bill Info */}
				<div className="grid grid-cols-2 gap-6 text-sm">
					<div>
						<p className="font-semibold text-[#888] text-xs uppercase tracking-wider">
							Payment Method
						</p>
						<p className="mt-1 font-semibold text-[#1a0a0e] uppercase">
							{bill.paymentMethod}
						</p>
					</div>
					<div>
						<p className="font-semibold text-[#888] text-xs uppercase tracking-wider">
							Payment Status
						</p>
						<Badge
							className={
								bill.paymentStatus === "paid"
									? "mt-1 bg-green-100 text-green-700"
									: "mt-1 bg-yellow-100 text-yellow-700"
							}
						>
							{bill.paymentStatus.toUpperCase()}
						</Badge>
					</div>
				</div>

				<Separator className="my-6" />

				{/* Items Table */}
				<div>
					<p className="mb-3 font-semibold text-[#888] text-xs uppercase tracking-wider">
						Items
					</p>
					<table className="w-full text-sm">
						<thead>
							<tr className="border-black/[0.08] border-b">
								<th className="pb-2 text-left font-semibold text-[#888]">#</th>
								<th className="pb-2 text-left font-semibold text-[#888]">
									Item
								</th>
								<th className="pb-2 text-right font-semibold text-[#888]">
									Weight
								</th>
								<th className="pb-2 text-right font-semibold text-[#888]">
									Rate/g
								</th>
								<th className="pb-2 text-right font-semibold text-[#888]">
									Making
								</th>
								<th className="pb-2 text-right font-semibold text-[#888]">
									Qty
								</th>
								<th className="pb-2 text-right font-semibold text-[#888]">
									Total
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-black/[0.04]">
							{bill.items.map((item, idx) => (
								<tr key={item.id}>
									<td className="py-3 text-[#888]">{idx + 1}</td>
									<td className="py-3">
										<p className="font-semibold text-[#1a0a0e]">
											{item.productName}
										</p>
										<p className="text-[#888] text-xs capitalize">
											{item.category}
											{item.karat ? ` · ${item.karat.toUpperCase()}` : ""}
										</p>
									</td>
									<td className="py-3 text-right text-[#666]">
										{item.weightGrams}g
									</td>
									<td className="py-3 text-right text-[#666]">
										₹{Number(item.goldRatePerGram).toLocaleString("en-IN")}
									</td>
									<td className="py-3 text-right text-[#666]">
										₹{Number(item.makingCharges).toLocaleString("en-IN")}
									</td>
									<td className="py-3 text-right text-[#666]">
										{item.quantity}
									</td>
									<td className="py-3 text-right font-semibold text-[#1a0a0e]">
										₹{Number(item.totalPrice).toLocaleString("en-IN")}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<Separator className="my-6" />

				{/* Totals */}
				<div className="flex justify-end">
					<div className="w-64 space-y-2 text-sm">
						<div className="flex justify-between text-[#666]">
							<span>Subtotal</span>
							<span>₹{Number(bill.subtotal).toLocaleString("en-IN")}</span>
						</div>
						<div className="flex justify-between text-[#666]">
							<span>Making Charges</span>
							<span>
								₹{Number(bill.makingChargesTotal).toLocaleString("en-IN")}
							</span>
						</div>
						{Number(bill.discountAmount) > 0 && (
							<div className="flex justify-between text-green-600">
								<span>Discount ({bill.discountPercent}%)</span>
								<span>
									-₹{Number(bill.discountAmount).toLocaleString("en-IN")}
								</span>
							</div>
						)}
						<div className="flex justify-between text-[#666]">
							<span>GST ({bill.gstPercent}%)</span>
							<span>₹{Number(bill.gstAmount).toLocaleString("en-IN")}</span>
						</div>
						<Separator />
						<div className="flex justify-between font-extrabold text-[#5c1f2e] text-base">
							<span>Grand Total</span>
							<span>₹{Number(bill.totalAmount).toLocaleString("en-IN")}</span>
						</div>
					</div>
				</div>

				{bill.notes && (
					<>
						<Separator className="my-6" />
						<div>
							<p className="font-semibold text-[#888] text-xs uppercase tracking-wider">
								Notes
							</p>
							<p className="mt-1 text-[#666] text-sm">{bill.notes}</p>
						</div>
					</>
				)}

				<Separator className="my-6" />
				<p className="text-center text-[#aaa] text-xs">
					Thank you for your purchase! · GemLedger Jewellery Billing System
				</p>
			</div>
		</div>
	);
}
