"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SignIn } from "@/lib/actions";
import { useState } from "react";

const formSchema = z.object({
	email: z.email("Informe um email válido.").min(1, "O email é obrigatório."),
	password: z
		.string("Este campo é obrigatório.")
		.min(1, "A senha é obrigatória."),
});

export function LoginForm({
	className,
	...props
}: React.ComponentPropsWithoutRef<"div"> & { className?: string }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	async function onSubmit(data: z.infer<typeof formSchema>) {
		const { email, password } = data;

		const formData = new FormData();
		formData.append("email", email);
		formData.append("password", password);

		setIsLoading(true);
		const promise = SignIn(formData).finally(() => setIsLoading(false));

		toast.promise(promise, {
			loading: "Entrando...",
			success: () => {
				router.push("/");
				return {
					message: "Usuário logado com sucesso:",
				};
			},
			error: (error) => {
				const message =
					error instanceof Error
						? error.message
						: "Erro desconhecido ao logar.";
				return {
					message,
				};
			},
			richColors: true,
			position: "bottom-right",
			classNames: {
				content: "flex flex-col gap-2",
			},
			style: {
				"--border-radius": "calc(var(--radius)  + 4px)",
			} as React.CSSProperties,
		});
	}

	return (
		<Card className="w-full sm:max-w-md" {...props}>
			<CardHeader>
				<CardTitle>Entrar</CardTitle>
				<CardDescription>
					Informe seu email e senha para acessar sua conta.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form id="form-login" onSubmit={form.handleSubmit(onSubmit)}>
					<FieldGroup className="flex flex-col gap-4">
						<Controller
							name="email"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor="form-login-email">Email</FieldLabel>
									<Input
										{...field}
										id="form-login-email"
										type="email"
										autoFocus
										aria-invalid={fieldState.invalid}
										placeholder="voce@exemplo.com"
										autoComplete="email"
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
						<Controller
							name="password"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel
										htmlFor="form-login-password"
										className="flex items-center justify-between"
									>
										<div>Senha</div>
										<Link
											href="/"
											className="text-sm font-normal hover:underline"
										>
											Esqueceu sua senha?
										</Link>
									</FieldLabel>
									<Input
										{...field}
										id="form-login-password"
										type="password"
										aria-invalid={fieldState.invalid}
										placeholder="••••••••"
										autoComplete="current-password"
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
					</FieldGroup>
				</form>
			</CardContent>
			<CardFooter className="flex-col gap-2">
				<Field orientation="horizontal">
					<Button
						type="submit"
						form="form-login"
						className="flex-1"
						disabled={isLoading}
					>
						{isLoading ? <Spinner /> : "Entrar"}
					</Button>
				</Field>
				<Link
					href="/auth/sign-up"
					className="text-sm text-muted-foreground hover:underline"
				>
					Não tem uma conta? Cadastre-se
				</Link>
			</CardFooter>
		</Card>
	);
}
