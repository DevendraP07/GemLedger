"use client";

import { ArrowLeft, CheckCircle, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { api } from "@/trpc/react";

interface BillItem {
	productId?: string;
	productName: string;
	category: "gold" | "silver" | "diamond" | "platinum" | "gemstone" | "other";
	karat?: "24k" | "22k" | "18k";
	weightGrams: string;
	goldRatePerGram: string;
	makingCharges: string;
	quantity: number;
	unitPrice: string;
	totalPrice: string;
}

const emptyItem = (): BillItem => ({
	productName: "",
	category: "gold",
	karat: undefined,
	weightGrams: "",
	goldRatePerGram: "",
	makingCharges: "0",
	quantity: 1,
	unitPrice: "0",
	totalPrice: "0",
});

export default function NewBillPage() {
	const router = useRouter();
	const [items, setItems] = useState<BillItem[]>([emptyItem()]);
	const [customerId, setCustomerId] = useState("");
	const [customerSearch, setCustomerSearch] = useState("");
	const [customerOpen, setCustomerOpen] = useState(false);
	const [paymentMethod, setPaymentMethod] = useState<
		"cash" | "card" | "upi" | "other"
	>("cash");
	const [discountPercent, setDiscountPercent] = useState("0");
	const [gstPercent, setGstPercent] = useState("3");
	const [notes, setNotes] = useState("");
	const [productSearch, setProductSearch] = useState("");
	const [productOpen, setProductOpen] = useState<number | null>(null);

	const { data: invoiceNumber } = api.billing.generateInvoiceNumber.useQuery();
	const { data: goldRates } = api.goldRate.getLatest.useQuery();
	const { data: products } = api.inventory.list.useQuery({
		search: productSearch || undefined,
		limit: 20,
		page: 1,
	});
	const { data: customers } = api.customer.list.useQuery({
		search: customerSearch || undefined,
		limit: 10,
		page: 1,
	});

	const createMutation = api.billing.create.useMutation({
		onSuccess: (data) => {
			toast.success(`Bill ${data.invoiceNumber} generated!`);
			router.push(`/billing/${data.id}`);
		},
		onError: (e) => toast.error(e.message),
	});

	const calcItemPrice = useCallback((item: BillItem): BillItem => {
		const weight = parseFloat(item.weightGrams) || 0;
		const rate = parseFloat(item.goldRatePerGram) || 0;
		const making = parseFloat(item.makingCharges) || 0;
		const qty = item.quantity || 1;
		const unit = weight * rate + making;
		const total = unit * qty;
		return {
			...item,
			unitPrice: unit.toFixed(2),
			totalPrice: total.toFixed(2),
		};
	}, []);

	const updateItem = (index: number, updates: Partial<BillItem>) => {
		setItems((prev) => {
			const item = prev[index];
			if (!item) return prev;
			const updated = { ...item, ...updates };
			return prev.map((item, i) =>
				i === index ? calcItemPrice(updated) : item,
			);
		});
	};

	const selectProduct = (
		index: number,
		product: NonNullable<typeof products>["items"][number],
	) => {
		const karat = product.karat as "24k" | "22k" | "18k" | undefined;
		const rateKey = karat ?? "22k";
		const goldRate = goldRates?.[rateKey]?.ratePerGram ?? "0";
		updateItem(index, {
			productId: product.id,
			productName: product.name,
			category: product.category,
			karat: karat,
			weightGrams: product.weightGrams,
			goldRatePerGram: goldRate,
			makingCharges: product.makingCharges,
		});
		setProductOpen(null);
	};

	const removeItem = (index: number) => {
		if (items.length === 1) return;
		setItems((prev) => prev.filter((_, i) => i !== index));
	};

	const subtotal = items.reduce(
		(sum, i) => sum + (parseFloat(i.totalPrice) || 0),
		0,
	);
	const discountAmt = (subtotal * parseFloat(discountPercent || "0")) / 100;
	const afterDiscount = subtotal - discountAmt;
	const gstAmt = (afterDiscount * parseFloat(gstPercent || "0")) / 100;
	const makingTotal = items.reduce(
		(sum, i) => sum + (parseFloat(i.makingCharges) || 0) * i.quantity,
		0,
	);
	const grandTotal = afterDiscount + gstAmt;

	const handleSubmit = () => {
		if (items.some((i) => !i.productName || !i.weightGrams)) {
			toast.error("Fill all required item fields");
			return;
		}
		if (!invoiceNumber) return;

		createMutation.mutate({
			invoiceNumber,
			customerId: customerId || undefined,
			items: items.map((i) => ({
				...i,
				karat: i.karat,
				quantity: i.quantity,
			})),
			subtotal: subtotal.toFixed(2),
			discountPercent: discountPercent,
			discountAmount: discountAmt.toFixed(2),
			gstPercent: gstPercent,
			gstAmount: gstAmt.toFixed(2),
			makingChargesTotal: makingTotal.toFixed(2),
			totalAmount: grandTotal.toFixed(2),
			paymentMethod,
			notes: notes || undefined,
		});
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center gap-4">
				<Button asChild size="icon" variant="ghost">
					<Link href="/billing">
						<ArrowLeft size={18} />
					</Link>
				</Button>
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">New Bill</h1>
					<p className="text-[#888] text-sm">
						Invoice:{" "}
						<span className="font-semibold text-[#5c1f2e]">
							{invoiceNumber ?? "Generating..."}
						</span>
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Left: Items */}
				<div className="space-y-4 lg:col-span-2">
					{/* Gold Rates Quick View */}
					{goldRates && (
						<Card className="border-[#c9a84c]/30 bg-amber-50/50">
							<CardContent className="flex flex-wrap items-center gap-6 pt-4">
								<p className="font-semibold text-[#888] text-xs uppercase tracking-wider">
									Current Gold Rates
								</p>
								{(["24k", "22k", "18k"] as const).map((k) => (
									<div className="text-center" key={k}>
										<p className="text-[#888] text-[10px] uppercase">{k}</p>
										<p className="font-bold text-[#1a0a0e] text-sm">
											₹
											{goldRates[k]
												? Number(goldRates[k]?.ratePerGram).toLocaleString(
														"en-IN",
													)
												: "—"}
											/gm
										</p>
									</div>
								))}
							</CardContent>
						</Card>
					)}

					{/* Bill Items */}
					<Card className="border-black/[0.07]">
						<CardHeader className="flex flex-row items-center justify-between pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-base">
								Bill Items
							</CardTitle>
							<Button
								className="border-[#5c1f2e]/20 text-[#5c1f2e]"
								onClick={() => setItems((p) => [...p, emptyItem()])}
								size="sm"
								variant="outline"
							>
								<Plus className="mr-1" size={14} /> Add Item
							</Button>
						</CardHeader>
						<CardContent className="space-y-4">
							{items.map((item, index) => (
								<div
									className="space-y-3 rounded-xl border border-black/[0.07] bg-[#faf8f5] p-4"
									key={`${item.productId || item.productName}-${item.weightGrams}`}
								>
									<div className="flex items-center justify-between">
										<p className="font-semibold text-[#888] text-xs uppercase">
											Item {index + 1}
										</p>
										{items.length > 1 && (
											<Button
												className="h-7 w-7 text-red-500"
												onClick={() => removeItem(index)}
												size="icon"
												variant="ghost"
											>
												<Trash2 size={14} />
											</Button>
										)}
									</div>

									{/* Product Search */}
									<div className="space-y-1.5">
										<Label className="text-xs">Search & Select Product</Label>
										<Popover
											onOpenChange={(o) => setProductOpen(o ? index : null)}
											open={productOpen === index}
										>
											<PopoverTrigger asChild>
												<Button
													className="w-full justify-start text-left font-normal"
													variant="outline"
												>
													<Search className="mr-2 text-[#aaa]" size={14} />
													{item.productName || "Search inventory..."}
												</Button>
											</PopoverTrigger>
											<PopoverContent align="start" className="w-80 p-0">
												<Command>
													<CommandInput
														onValueChange={setProductSearch}
														placeholder="Search product..."
													/>
													<CommandList>
														<CommandEmpty>No products found.</CommandEmpty>
														<CommandGroup>
															{products?.items.map((p) => (
																<CommandItem
																	key={p.id}
																	onSelect={() => selectProduct(index, p)}
																>
																	<div className="flex-1">
																		<p className="font-medium text-sm">
																			{p.name}
																		</p>
																		<p className="text-[#888] text-xs capitalize">
																			{p.category} · {p.weightGrams}g · Stock:{" "}
																			{p.stockQty}
																		</p>
																	</div>
																	{item.productId === p.id && (
																		<CheckCircle
																			className="text-green-600"
																			size={14}
																		/>
																	)}
																</CommandItem>
															))}
														</CommandGroup>
													</CommandList>
												</Command>
											</PopoverContent>
										</Popover>
									</div>

									<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
										<div className="space-y-1.5">
											<Label className="text-xs">Product Name *</Label>
											<Input
												onChange={(e) =>
													updateItem(index, { productName: e.target.value })
												}
												placeholder="Item name"
												value={item.productName}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Category</Label>
											<Select
												onValueChange={(v) =>
													updateItem(index, {
														category: v as BillItem["category"],
													})
												}
												value={item.category}
											>
												<SelectTrigger>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{[
														"gold",
														"silver",
														"diamond",
														"platinum",
														"gemstone",
														"other",
													].map((c) => (
														<SelectItem
															className="capitalize"
															key={c}
															value={c}
														>
															{c}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Karat</Label>
											<Select
												onValueChange={(v) => {
													const rate =
														goldRates?.[v as "24k" | "22k" | "18k"]
															?.ratePerGram ?? "";
													updateItem(index, {
														karat: v as BillItem["karat"],
														goldRatePerGram: rate,
													});
												}}
												value={item.karat ?? ""}
											>
												<SelectTrigger>
													<SelectValue placeholder="—" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="24k">24K</SelectItem>
													<SelectItem value="22k">22K</SelectItem>
													<SelectItem value="18k">18K</SelectItem>
												</SelectContent>
											</Select>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Weight (g) *</Label>
											<Input
												onChange={(e) =>
													updateItem(index, { weightGrams: e.target.value })
												}
												placeholder="5.500"
												step="0.001"
												type="number"
												value={item.weightGrams}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Gold Rate (₹/g)</Label>
											<Input
												onChange={(e) =>
													updateItem(index, { goldRatePerGram: e.target.value })
												}
												placeholder="6842"
												type="number"
												value={item.goldRatePerGram}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Making Charges (₹)</Label>
											<Input
												onChange={(e) =>
													updateItem(index, { makingCharges: e.target.value })
												}
												placeholder="500"
												type="number"
												value={item.makingCharges}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Quantity</Label>
											<Input
												min="1"
												onChange={(e) =>
													updateItem(index, {
														quantity: Number(e.target.value),
													})
												}
												type="number"
												value={item.quantity}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Unit Price (₹)</Label>
											<Input
												className="bg-white font-semibold text-[#5c1f2e]"
												readOnly
												value={`₹${Number(item.unitPrice).toLocaleString("en-IN")}`}
											/>
										</div>
										<div className="space-y-1.5">
											<Label className="text-xs">Total Price (₹)</Label>
											<Input
												className="bg-white font-bold text-[#5c1f2e]"
												readOnly
												value={`₹${Number(item.totalPrice).toLocaleString("en-IN")}`}
											/>
										</div>
									</div>
								</div>
							))}
						</CardContent>
					</Card>
				</div>

				{/* Right: Summary */}
				<div className="space-y-4">
					{/* Customer */}
					<Card className="border-black/[0.07]">
						<CardHeader className="pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-sm">
								Customer (Optional)
							</CardTitle>
						</CardHeader>
						<CardContent>
							<Popover onOpenChange={setCustomerOpen} open={customerOpen}>
								<PopoverTrigger asChild>
									<Button
										className="w-full justify-start text-left font-normal"
										variant="outline"
									>
										<Search className="mr-2 text-[#aaa]" size={14} />
										{customers?.items.find((c) => c.id === customerId)?.name ??
											"Search customer..."}
									</Button>
								</PopoverTrigger>
								<PopoverContent align="start" className="w-72 p-0">
									<Command>
										<CommandInput
											onValueChange={setCustomerSearch}
											placeholder="Search customer..."
										/>
										<CommandList>
											<CommandEmpty>
												<div className="py-2 text-center">
													<p className="text-[#888] text-xs">
														No customer found
													</p>
													<Button
														asChild
														className="mt-1 text-[#5c1f2e]"
														size="sm"
														variant="ghost"
													>
														<Link href="/customers">Add Customer</Link>
													</Button>
												</div>
											</CommandEmpty>
											<CommandGroup>
												{customers?.items.map((c) => (
													<CommandItem
														key={c.id}
														onSelect={() => {
															setCustomerId(c.id);
															setCustomerOpen(false);
														}}
													>
														<div>
															<p className="font-medium text-sm">{c.name}</p>
															<p className="text-[#888] text-xs">{c.phone}</p>
														</div>
														{customerId === c.id && (
															<CheckCircle
																className="ml-auto text-green-600"
																size={14}
															/>
														)}
													</CommandItem>
												))}
											</CommandGroup>
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
							{customerId && (
								<Button
									className="mt-2 text-[#888]"
									onClick={() => setCustomerId("")}
									size="sm"
									variant="ghost"
								>
									Clear customer
								</Button>
							)}
						</CardContent>
					</Card>

					{/* Payment & Charges */}
					<Card className="border-black/[0.07]">
						<CardHeader className="pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-sm">
								Payment Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="space-y-1.5">
								<Label className="text-xs">Payment Method</Label>
								<Select
									onValueChange={(v) =>
										setPaymentMethod(v as typeof paymentMethod)
									}
									value={paymentMethod}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="cash">Cash</SelectItem>
										<SelectItem value="card">Card</SelectItem>
										<SelectItem value="upi">UPI</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">Discount (%)</Label>
								<Input
									max="100"
									min="0"
									onChange={(e) => setDiscountPercent(e.target.value)}
									step="0.1"
									type="number"
									value={discountPercent}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">GST (%)</Label>
								<Input
									max="100"
									min="0"
									onChange={(e) => setGstPercent(e.target.value)}
									step="0.1"
									type="number"
									value={gstPercent}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">Notes</Label>
								<Input
									onChange={(e) => setNotes(e.target.value)}
									placeholder="Optional notes..."
									value={notes}
								/>
							</div>
						</CardContent>
					</Card>

					{/* Bill Summary */}
					<Card className="border-[#5c1f2e]/20 bg-[#faf8f5]">
						<CardHeader className="pb-3">
							<CardTitle className="font-bold text-[#1a0a0e] text-sm">
								Bill Summary
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2 text-sm">
							<div className="flex justify-between text-[#666]">
								<span>Subtotal</span>
								<span>
									₹
									{subtotal.toLocaleString("en-IN", {
										minimumFractionDigits: 2,
									})}
								</span>
							</div>
							<div className="flex justify-between text-[#666]">
								<span>Making Charges</span>
								<span>
									₹
									{makingTotal.toLocaleString("en-IN", {
										minimumFractionDigits: 2,
									})}
								</span>
							</div>
							{parseFloat(discountPercent) > 0 && (
								<div className="flex justify-between text-green-600">
									<span>Discount ({discountPercent}%)</span>
									<span>
										-₹
										{discountAmt.toLocaleString("en-IN", {
											minimumFractionDigits: 2,
										})}
									</span>
								</div>
							)}
							<div className="flex justify-between text-[#666]">
								<span>GST ({gstPercent}%)</span>
								<span>
									₹
									{gstAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
								</span>
							</div>
							<Separator />
							<div className="flex justify-between font-extrabold text-[#5c1f2e] text-base">
								<span>Grand Total</span>
								<span>
									₹
									{grandTotal.toLocaleString("en-IN", {
										minimumFractionDigits: 2,
									})}
								</span>
							</div>
							<div className="pt-2">
								<Badge className="w-full justify-center bg-[#5c1f2e]/10 text-[#5c1f2e] uppercase tracking-wider">
									{paymentMethod}
								</Badge>
							</div>
						</CardContent>
					</Card>

					<Button
						className="w-full bg-[#5c1f2e] py-6 font-bold text-base text-white hover:bg-[#7a2940]"
						disabled={createMutation.isPending}
						onClick={handleSubmit}
					>
						{createMutation.isPending
							? "Generating Bill..."
							: "Generate Bill & Invoice"}
					</Button>
				</div>
			</div>
		</div>
	);
}
