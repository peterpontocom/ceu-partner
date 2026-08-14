import { SignUpForm } from "@/components/sign-up-form";
import Image from "next/image";

export default function Login() {
	return (
		<div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
			<div className="w-full max-w-lg flex flex-col gap-6 items-center justify-center">
				<div>
					<Image
						className="block dark:hidden"
						src="/ceu-logo-light-mode.svg"
						alt="CEU Logo"
						width={100}
						height={39}
					/>
					<Image
						className="hidden dark:block"
						src="/ceu-logo-dark-mode.svg"
						alt="CEU Logo"
						width={100}
						height={39}
					/>
				</div>
				<p className="text-center text-sm text-muted-foreground">
					Seja bem-vindo(a) à CEU! Cadastre sua empresa como parceira e comece a
					oferecer seus produtos e descontos para a nossa comunidade.
				</p>
				<SignUpForm />
			</div>
		</div>
	);
}
