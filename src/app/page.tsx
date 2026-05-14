import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	const navLinks = [
		{ label: "Features", href: "#features" },
		{ label: "How it works", href: "#how" },
		{ label: "Modules", href: "#modules" },
	];

	const footerLinks = ["Privacy", "Terms", "Support", "Contact"];

	return (
		<div className="min-h-screen bg-white font-sans">
			{/* ── NAV ── */}
			<nav className="sticky top-0 z-50 border-black/[0.06] border-b bg-white/95 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
					<Link className="flex items-center gap-2.5" href="/">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5c1f2e] font-bold text-sm text-white">
							GL
						</div>
						<span className="font-bold text-[#5c1f2e] text-lg">GemLedger</span>
					</Link>
					<ul className="hidden items-center gap-8 md:flex">
						{navLinks.map((item) => (
							<li key={item.label}>
								<a
									className="font-medium text-[#555] text-sm transition hover:text-[#5c1f2e]"
									href={item.href}
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<div className="flex items-center gap-2.5">
						<Button
							asChild
							className="border-black/10 text-[#5c1f2e]"
							size="sm"
							variant="outline"
						>
							<Link href="/login">Log in</Link>
						</Button>
						<Button
							asChild
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							size="sm"
						>
							<Link href="/register">Get Started</Link>
						</Button>
					</div>
				</div>
			</nav>

			{/* ── HERO ── */}
			<section className="relative overflow-hidden bg-[#faf8f5]">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(92,31,46,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(92,31,46,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />

				<div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
					<div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
						{/* LEFT */}
						<div className="max-w-xl">
							<div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#5c1f2e]/8 px-4 py-1.5 font-semibold text-[#5c1f2e] text-xs">
								<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c9a84c]" />
								Trusted by 500+ jewellery shops across India
							</div>

							<h1 className="mb-6 font-extrabold text-[#1a0a0e] text-[3.25rem] leading-[1.1] tracking-tight md:text-[4rem]">
								Smart billing for
								<br />
								<span className="text-[#c9a84c]">every jewel.</span>
							</h1>

							<p className="mb-8 text-[#555] text-lg leading-relaxed">
								GemLedger is the complete billing and inventory management
								system built specifically for jewellery shops. Manage gold
								rates, stock, GST invoices, customer records and reports — all
								in one place.
							</p>

							<div className="flex flex-wrap gap-3">
								<Button
									asChild
									className="bg-[#5c1f2e] px-8 text-white hover:bg-[#7a2940]"
									size="lg"
								>
									<Link href="/register">Start for free</Link>
								</Button>
								<Button
									asChild
									className="border-black/15 px-8 text-[#5c1f2e]"
									size="lg"
									variant="outline"
								>
									<a href="#how">See how it works →</a>
								</Button>
							</div>

							<div className="mt-10 flex flex-wrap gap-6 text-[#777] text-sm">
								{[
									"GST-ready invoices",
									"Real-time gold rates",
									"PDF billing & receipts",
								].map((t) => (
									<span className="flex items-center gap-1.5" key={t}>
										<span className="text-[#c9a84c]">✦</span> {t}
									</span>
								))}
							</div>
						</div>

						{/* RIGHT — Dashboard preview */}
						<div className="relative lg:pl-8">
							<div className="rounded-2xl border border-black/[0.08] bg-white shadow-2xl shadow-[#5c1f2e]/10">
								{/* Window chrome */}
								<div className="flex items-center gap-2 border-black/[0.06] border-b px-5 py-3.5">
									<span className="h-3 w-3 rounded-full bg-red-400" />
									<span className="h-3 w-3 rounded-full bg-yellow-400" />
									<span className="h-3 w-3 rounded-full bg-green-400" />
									<span className="ml-4 rounded-md bg-[#f5f0e8] px-3 py-1 text-[#888] text-[11px]">
										gemledger.app/dashboard
									</span>
								</div>

								{/* Dashboard content */}
								<div className="p-5">
									<div className="mb-5 flex items-center justify-between">
										<div>
											<p className="font-bold text-[#1a0a0e] text-sm">
												Good morning, Arjun 👋
											</p>
											<p className="text-[#888] text-xs">
												Today's shop overview
											</p>
										</div>
										<div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5c1f2e] font-bold text-white text-xs">
											A
										</div>
									</div>

									{/* Gold Rate Banner */}
									<div className="mb-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#5c1f2e] to-[#7a2940] px-4 py-3 text-white">
										<div>
											<p className="font-medium text-[10px] text-white/70">
												Live Gold Rate
											</p>
											<p className="font-extrabold text-lg">₹6,842/gm</p>
											<p className="text-[9px] text-white/60">
												22K · Updated 9:30 AM
											</p>
										</div>
										<div className="text-right">
											<p className="text-[10px] text-white/70">24K</p>
											<p className="font-bold">₹7,465/gm</p>
											<p className="mt-1 text-[10px] text-white/70">18K</p>
											<p className="font-bold">₹5,611/gm</p>
										</div>
									</div>

									{/* Stat cards */}
									<div className="mb-5 grid grid-cols-3 gap-3">
										{[
											{
												label: "Today's Bills",
												value: "12",
												delta: "₹2.4L revenue",
												color: "text-[#5c1f2e]",
												bg: "bg-rose-50",
											},
											{
												label: "Stock Items",
												value: "248",
												delta: "4 low stock",
												color: "text-amber-700",
												bg: "bg-amber-50",
											},
											{
												label: "Customers",
												value: "89",
												delta: "+3 this week",
												color: "text-emerald-700",
												bg: "bg-emerald-50",
											},
										].map((s) => (
											<div className={`rounded-xl ${s.bg} p-3`} key={s.label}>
												<p className="font-medium text-[#666] text-[10px]">
													{s.label}
												</p>
												<p className={`mt-1 font-extrabold text-xl ${s.color}`}>
													{s.value}
												</p>
												<p className="mt-0.5 text-[#888] text-[9px]">
													{s.delta}
												</p>
											</div>
										))}
									</div>

									{/* Recent bills */}
									<p className="mb-2.5 font-bold text-[#1a0a0e] text-xs">
										Recent Bills
									</p>
									<div className="space-y-2">
										{[
											{
												ref: "GL-20250512-0012",
												customer: "Priya Sharma",
												amount: "₹48,500",
												status: "Paid",
												statusBg: "bg-green-100 text-green-700",
											},
											{
												ref: "GL-20250512-0011",
												customer: "Rahul Mehta",
												amount: "₹1,24,000",
												status: "Paid",
												statusBg: "bg-green-100 text-green-700",
											},
											{
												ref: "GL-20250512-0010",
												customer: "Walk-in",
												amount: "₹22,300",
												status: "Pending",
												statusBg: "bg-yellow-100 text-yellow-700",
											},
										].map((b) => (
											<div
												className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-3 py-2"
												key={b.ref}
											>
												<div>
													<p className="font-semibold text-[#1a0a0e] text-[11px]">
														{b.ref}
													</p>
													<p className="text-[#888] text-[10px]">
														{b.customer}
													</p>
												</div>
												<div className="flex items-center gap-2">
													<p className="font-bold text-[#5c1f2e] text-[11px]">
														{b.amount}
													</p>
													<span
														className={`rounded-full px-2 py-0.5 font-semibold text-[9px] ${b.statusBg}`}
													>
														{b.status}
													</span>
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							{/* Floating notification */}
							<div className="absolute top-16 -right-3 z-10 w-52 rounded-xl border border-black/[0.07] bg-white p-3 shadow-lg">
								<div className="flex items-start gap-2">
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[10px]">
										⚠️
									</div>
									<div>
										<p className="font-semibold text-[#1a0a0e] text-[11px]">
											Low Stock Alert
										</p>
										<p className="text-[#888] text-[10px]">
											22K Gold Chain · Only 2 left
										</p>
										<p className="mt-1 text-[#aaa] text-[9px]">
											10 minutes ago
										</p>
									</div>
								</div>
							</div>

							{/* Floating bill badge */}
							<div className="absolute bottom-12 -left-3 z-10 flex items-center gap-2 rounded-xl border border-black/[0.07] bg-white px-3 py-2.5 shadow-lg">
								<div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5c1f2e] font-bold text-[10px] text-white">
									✓
								</div>
								<div>
									<p className="font-semibold text-[#1a0a0e] text-[10px]">
										Invoice generated
									</p>
									<p className="text-[#888] text-[9px]">
										GL-0012 · ₹48,500 · PDF ready
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── HOW IT WORKS ── */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="how">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
						How it works
					</p>
					<h2 className="font-extrabold text-4xl text-[#1a0a0e]">
						From gold rate to invoice in seconds
					</h2>
					<p className="mx-auto mt-4 max-w-lg text-[#666] text-base">
						GemLedger streamlines every step of the jewellery billing process.
					</p>
				</div>

				<div className="relative grid grid-cols-1 gap-0 md:grid-cols-4">
					<div className="absolute top-10 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-[#5c1f2e]/20 to-transparent md:block" />
					{[
						{
							num: "1",
							icon: "💰",
							title: "Set Gold Rates",
							desc: "Admin updates daily gold rates for 24K, 22K, and 18K. Rates auto-apply to all new bills.",
						},
						{
							num: "2",
							icon: "🏷️",
							title: "Manage Inventory",
							desc: "Add jewellery items with weight, category, making charges. Stock updates automatically after every sale.",
						},
						{
							num: "3",
							icon: "🧾",
							title: "Generate Bills",
							desc: "Cashier selects items, system auto-calculates price based on weight × gold rate + making charges + GST.",
						},
						{
							num: "4",
							icon: "📊",
							title: "Track & Report",
							desc: "Admin views daily/monthly sales, revenue trends, top products, and exports PDF/Excel reports.",
						},
					].map((s) => (
						<div
							className="relative flex flex-col items-center px-6 text-center"
							key={s.num}
						>
							<div className="relative z-10 mb-5 flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-[#5c1f2e]/15 bg-white text-3xl shadow-[#5c1f2e]/08 shadow-md">
								{s.icon}
								<span className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5c1f2e] font-bold text-[10px] text-white">
									{s.num}
								</span>
							</div>
							<h3 className="mb-2 font-bold text-[#1a0a0e] text-sm">
								{s.title}
							</h3>
							<p className="text-[#666] text-sm leading-relaxed">{s.desc}</p>
						</div>
					))}
				</div>
			</section>

			{/* ── FEATURES ── */}
			<section className="bg-[#faf8f5] py-24" id="features">
				<div className="mx-auto max-w-7xl px-6">
					<div className="mb-14 text-center">
						<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
							Features
						</p>
						<h2 className="font-extrabold text-4xl text-[#1a0a0e]">
							Everything a jewellery shop needs
						</h2>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
						{[
							{
								icon: "💎",
								title: "Inventory Management",
								desc: "Manage gold, silver, diamond, and platinum items with weight, karat, making charges, and real-time stock tracking.",
								tag: "Inventory",
								tagColor: "bg-rose-100 text-rose-700",
							},
							{
								icon: "🧾",
								title: "Smart Billing",
								desc: "Auto-calculate totals using live gold rates. Apply GST (3%), discounts, and making charges. Generate PDF invoices instantly.",
								tag: "Billing",
								tagColor: "bg-amber-100 text-amber-700",
							},
							{
								icon: "💰",
								title: "Gold Rate Management",
								desc: "Update daily gold rates for 24K, 22K, and 18K. Full rate history maintained. Rates reflect in all bills automatically.",
								tag: "Gold Rates",
								tagColor: "bg-yellow-100 text-yellow-700",
							},
							{
								icon: "👥",
								title: "Customer Records",
								desc: "Store customer profiles with contact details. Link bills to customers. View complete purchase history at a glance.",
								tag: "Customers",
								tagColor: "bg-blue-100 text-blue-700",
							},
							{
								icon: "📊",
								title: "Reports & Analytics",
								desc: "Daily, weekly, and monthly sales reports. Top products, revenue trends, cashier performance. Export to PDF or Excel.",
								tag: "Reports",
								tagColor: "bg-green-100 text-green-700",
							},
							{
								icon: "🔔",
								title: "Alerts & Notifications",
								desc: "Low stock alerts, billing confirmations, and system notifications keep admin and staff informed in real time.",
								tag: "Notifications",
								tagColor: "bg-purple-100 text-purple-700",
							},
						].map((f) => (
							<div
								className="group rounded-2xl border border-black/[0.07] bg-white p-7 transition hover:-translate-y-1 hover:shadow-[#5c1f2e]/[0.07] hover:shadow-xl"
								key={f.title}
							>
								<div className="mb-4 flex items-start justify-between">
									<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#faf8f5] text-2xl">
										{f.icon}
									</div>
									<span
										className={`rounded-full px-2.5 py-1 font-semibold text-[11px] ${f.tagColor}`}
									>
										{f.tag}
									</span>
								</div>
								<h3 className="mb-2 font-bold text-[#1a0a0e] text-base">
									{f.title}
								</h3>
								<p className="text-[#666] text-sm leading-relaxed">{f.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── MODULES / ROLES ── */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="modules">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
						Role-based access
					</p>
					<h2 className="font-extrabold text-4xl text-[#1a0a0e]">
						Built for every role in your shop
					</h2>
				</div>

				<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
					{[
						{
							role: "Admin / Shop Owner",
							icon: "👑",
							bg: "bg-[#5c1f2e]",
							textColor: "text-white",
							items: [
								"Full inventory control",
								"Gold rate management",
								"Sales & revenue reports",
								"Staff account management",
								"Supplier & purchase orders",
								"System configuration",
							],
						},
						{
							role: "Cashier / Billing Staff",
							icon: "🧾",
							bg: "bg-[#faf8f5]",
							textColor: "text-[#1a0a0e]",
							items: [
								"Generate bills & invoices",
								"Search inventory items",
								"Apply discounts & GST",
								"Add customer records",
								"Print / download receipts",
								"View today's billing summary",
							],
						},
						{
							role: "Staff",
							icon: "👤",
							bg: "bg-[#faf8f5]",
							textColor: "text-[#1a0a0e]",
							items: [
								"View inventory",
								"Check stock availability",
								"Report low stock",
								"View gold rates",
								"Basic billing access",
								"View own transactions",
							],
						},
					].map((r) => (
						<div
							className={`rounded-3xl p-8 ${r.bg} border border-black/[0.06]`}
							key={r.role}
						>
							<div className="mb-4 text-3xl">{r.icon}</div>
							<h3
								className={`mb-2 font-extrabold text-xl ${r.textColor === "text-white" ? "text-white" : "text-[#1a0a0e]"}`}
							>
								{r.role}
							</h3>
							<ul className="mt-5 space-y-3">
								{r.items.map((item) => (
									<li
										className={`flex items-center gap-3 text-sm ${r.textColor === "text-white" ? "text-white/80" : "text-[#444]"}`}
										key={item}
									>
										<span
											className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-bold text-[10px] ${r.textColor === "text-white" ? "bg-[#c9a84c] text-[#1a0a0e]" : "bg-[#5c1f2e] text-white"}`}
										>
											✓
										</span>
										{item}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</section>

			{/* ── CTA ── */}
			<section
				className="relative overflow-hidden bg-[#1a0a0e] py-28 text-center"
				id="cta"
			>
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(201,168,76,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(201,168,76,0.04)_1px,transparent_1px)] bg-[size:40px_40px]" />
				<div className="relative z-10 mx-auto max-w-2xl px-6">
					<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold text-white/80 text-xs">
						💎 &nbsp;The smartest billing system for jewellery shops
					</div>
					<h2 className="mb-5 font-extrabold text-5xl text-white leading-tight">
						Your shop deserves better than spreadsheets
					</h2>
					<p className="mb-10 text-lg text-white/60 leading-relaxed">
						Replace manual billing, paper records and calculation errors with
						GemLedger — the complete digital solution built for jewellery
						retail.
					</p>
					<div className="flex flex-wrap justify-center gap-3.5">
						<Button
							asChild
							className="bg-[#c9a84c] px-10 font-semibold text-[#1a0a0e] hover:bg-[#b8943e]"
							size="lg"
						>
							<Link href="/register">Get started free</Link>
						</Button>
						<Button
							asChild
							className="border-white/20 bg-transparent px-10 text-white hover:bg-white/[0.08]"
							size="lg"
							variant="outline"
						>
							<Link href="/login">Sign in</Link>
						</Button>
					</div>
					<p className="mt-6 text-sm text-white/40">
						No credit card required · Free setup · Full GST compliance
					</p>
				</div>
			</section>

			{/* ── FOOTER ── */}
			<footer className="bg-[#0d0508] px-6 py-12">
				<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
					<div className="flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c9a84c] font-bold text-[#1a0a0e] text-xs">
							GL
						</div>
						<span className="font-bold text-lg text-white">GemLedger</span>
					</div>
					<div className="flex gap-6">
						{footerLinks.map((l) => (
							<a
								className="text-sm text-white/40 transition hover:text-white"
								href="/"
								key={l}
							>
								{l}
							</a>
						))}
					</div>
					<p className="text-sm text-white/30">
						&copy; 2025 GemLedger. All rights reserved.
					</p>
				</div>
			</footer>
		</div>
	);
}
