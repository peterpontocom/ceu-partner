import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function hasEnvVars() {
	return (
		typeof process.env.NEXT_PUBLIC_SUPABASE_URL !== "undefined" &&
		typeof process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== "undefined"
	);
}
