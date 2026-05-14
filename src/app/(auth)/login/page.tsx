"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/server/better-auth/client";

export default function LoginPage() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const { error } = await authClient.signIn.email({
				email,
				password,
			});
			if (error) {
				toast.error(error.message ?? "Invalid credentials");
				return;
			}
			toast.success("Welcome back!");
			router.push("/dashboard");
		} catch {
			toast.error("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Brand */}
			<div className="text-center">
				<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5c1f2e] shadow-[#5c1f2e]/20 shadow-lg">
					<span className="font-extrabold text-lg text-white">GL</span>
				</div>
				<h1 className="font-extrabold text-2xl text-[#1a0a0e]">GemLedger</h1>
				<p className="mt-1 text-[#888] text-sm">
					Jewellery Billing & Inventory
				</p>
			</div>

			<Card className="border-black/[0.08] shadow-[#5c1f2e]/[0.06] shadow-xl">
				<CardHeader className="pb-4">
					<CardTitle className="text-[#1a0a0e] text-xl">Sign in</CardTitle>
					<CardDescription>
						Enter your credentials to access the system
					</CardDescription>
				</CardHeader>
				<form onSubmit={handleLogin}>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="email">Email address</Label>
							<Input
								autoComplete="email"
								id="email"
								onChange={(e) => setEmail(e.target.value)}
								placeholder="admin@yourshop.com"
								required
								type="email"
								value={email}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<Input
								autoComplete="current-password"
								id="password"
								onChange={(e) => setPassword(e.target.value)}
								placeholder="••••••••"
								required
								type="password"
								value={password}
							/>
						</div>
					</CardContent>
					<CardFooter className="flex-col gap-4 pt-2">
						<Button
							className="w-full bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={loading}
							type="submit"
						>
							{loading ? "Signing in..." : "Sign in"}
						</Button>
						<p className="text-center text-[#888] text-sm">
							Don't have an account?{" "}
							<Link
								className="font-semibold text-[#5c1f2e] hover:underline"
								href="/register"
							>
								Register here
							</Link>
						</p>
					</CardFooter>
				</form>
			</Card>
		</div>
	);
}
