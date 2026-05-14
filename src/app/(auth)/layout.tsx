export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
			<div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(92,31,46,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(92,31,46,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
			<div className="relative z-10 w-full max-w-md px-4">{children}</div>
		</div>
	);
}
