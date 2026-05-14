"use client";

import { Bell, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/server/better-auth/client";

interface TopBarProps {
	user: {
		id: string;
		name: string;
		email: string;
		role?: string | null;
	};
}

export function TopBar({ user }: TopBarProps) {
	const router = useRouter();

	const handleLogout = async () => {
		await authClient.signOut();
		toast.success("Signed out successfully");
		router.push("/login");
	};

	const initials = user.name
		.split(" ")
		.map((n) => n[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<header className="flex h-16 items-center justify-between border-black/[0.06] border-b bg-white px-6">
			<div>
				<p className="font-semibold text-[#1a0a0e] text-sm">
					{greeting()}, {user.name.split(" ")[0]} 👋
				</p>
				<p className="text-[#888] text-xs">{formatDate()}</p>
			</div>

			<div className="flex items-center gap-3">
				<Button
					asChild
					className="relative text-[#666] hover:text-[#5c1f2e]"
					size="icon"
					variant="ghost"
				>
					<Link href="/notifications">
						<Bell size={18} />
					</Link>
				</Button>

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							className="flex items-center gap-2 px-2 hover:bg-[#faf8f5]"
							variant="ghost"
						>
							<Avatar className="h-8 w-8">
								<AvatarFallback className="bg-[#5c1f2e] font-bold text-white text-xs">
									{initials}
								</AvatarFallback>
							</Avatar>
							<div className="hidden text-left md:block">
								<p className="font-semibold text-[#1a0a0e] text-sm">
									{user.name}
								</p>
								<p className="text-[#888] text-[11px] capitalize">
									{user.role ?? "staff"}
								</p>
							</div>
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-48">
						<DropdownMenuLabel>My Account</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuItem asChild>
							<Link className="flex items-center gap-2" href="/settings">
								<User size={14} /> Profile & Settings
							</Link>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							className="flex items-center gap-2 text-red-600 focus:text-red-600"
							onClick={handleLogout}
						>
							<LogOut size={14} /> Sign out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</header>
	);
}

function greeting() {
	const h = new Date().getHours();
	if (h < 12) return "Good morning";
	if (h < 17) return "Good afternoon";
	return "Good evening";
}

function formatDate() {
	return new Date().toLocaleDateString("en-IN", {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
	});
}
