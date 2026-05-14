"use client";

import {
	BarChart3,
	Bell,
	Gem,
	LayoutDashboard,
	Package,
	Receipt,
	Settings,
	TrendingUp,
	Truck,
	Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Role = "admin" | "cashier" | "staff";

interface NavItem {
	label: string;
	href: string;
	icon: React.ReactNode;
	roles: Role[];
	badge?: string;
}

const navItems: NavItem[] = [
	{
		label: "Dashboard",
		href: "/dashboard",
		icon: <LayoutDashboard size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Inventory",
		href: "/inventory",
		icon: <Package size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Billing",
		href: "/billing",
		icon: <Receipt size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Customers",
		href: "/customers",
		icon: <Users size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Gold Rates",
		href: "/gold-rates",
		icon: <TrendingUp size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Suppliers",
		href: "/suppliers",
		icon: <Truck size={18} />,
		roles: ["admin"],
	},
	{
		label: "Reports",
		href: "/reports",
		icon: <BarChart3 size={18} />,
		roles: ["admin"],
	},
	{
		label: "Notifications",
		href: "/notifications",
		icon: <Bell size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
	{
		label: "Users",
		href: "/users",
		icon: <Users size={18} />,
		roles: ["admin"],
	},
	{
		label: "Settings",
		href: "/settings",
		icon: <Settings size={18} />,
		roles: ["admin", "cashier", "staff"],
	},
];

interface SidebarProps {
	role: Role;
}

export function Sidebar({ role }: SidebarProps) {
	const pathname = usePathname();

	const filtered = navItems.filter((item) => item.roles.includes(role));

	return (
		<aside className="flex h-full w-60 shrink-0 flex-col overflow-y-auto bg-[#1a0a0e]">
			{/* Brand */}
			<div className="flex h-16 items-center gap-3 border-white/[0.06] border-b px-5">
				<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c9a84c]">
					<Gem className="text-[#1a0a0e]" size={14} />
				</div>
				<div>
					<p className="font-extrabold text-sm text-white">GemLedger</p>
					<p className="text-[10px] text-white/40 capitalize">{role}</p>
				</div>
			</div>

			{/* Nav */}
			<nav className="flex-1 px-3 py-4">
				<ul className="space-y-0.5">
					{filtered.map((item) => {
						const isActive =
							pathname === item.href ||
							(item.href !== "/dashboard" && pathname.startsWith(item.href));

						return (
							<li key={item.href}>
								<Link
									className={cn(
										"flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-sm transition-all",
										isActive
											? "bg-[#c9a84c] text-[#1a0a0e]"
											: "text-white/60 hover:bg-white/[0.06] hover:text-white",
									)}
									href={item.href}
								>
									<span
										className={cn(
											isActive ? "text-[#1a0a0e]" : "text-white/40",
										)}
									>
										{item.icon}
									</span>
									{item.label}
									{item.badge && (
										<Badge className="ml-auto bg-[#5c1f2e] px-1.5 py-0 text-[10px] text-white">
											{item.badge}
										</Badge>
									)}
								</Link>
							</li>
						);
					})}
				</ul>
			</nav>

			{/* Footer */}
			<div className="border-white/[0.06] border-t px-4 py-3">
				<p className="text-center text-[10px] text-white/25">
					© 2026 GemLedger
				</p>
			</div>
		</aside>
	);
}
