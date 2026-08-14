"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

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
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { SignUp } from "@/lib/actions";
import { useRouter } from "next/navigation";
import Link from "next/link";

const optionalUrl = z
	.union([z.url("Informe uma URL válida."), z.literal("")])
	.optional();

const optionalText = (max: number, message = "Muito longo.") =>
	z.string().max(max, message).optional();

const step1Schema = z.object({
	name: z
		.string()
		.min(2, "O nome deve ter no mínimo 2 caracteres.")
		.max(64, "O nome deve ter no máximo 64 caracteres."),
	email: z.email("Informe um email válido.").min(1, "O email é obrigatório."),
	password: z
		.string()
		.min(8, "A senha deve ter no mínimo 8 caracteres.")
		.max(64, "A senha deve ter no máximo 64 caracteres."),
});

const step2Schema = z.object({
	phoneNumber: optionalText(20, "Telefone muito longo."),
	address: optionalText(255, "Endereço muito longo."),
	website: optionalUrl,
});

const step3Schema = z.object({
	description: optionalText(
		500,
		"A descrição deve ter no máximo 500 caracteres.",
	),
	businessType: optionalText(64, "Tipo de negócio muito longo."),
	discountPercentage: z
		.number()
		.min(0, "O desconto não pode ser negativo.")
		.max(100, "O desconto não pode ser maior que 100%.")
		.optional(),
});

const step4Schema = z.object({
	avatarUrl: optionalUrl,
	coverImageUrl: optionalUrl,
	instagram: optionalText(120, "Muito longo."),
	facebook: optionalText(120, "Muito longo."),
	tiktok: optionalText(120, "Muito longo."),
	whatsapp: optionalText(30, "Muito longo."),
});

const formSchema = step1Schema
	.extend(step2Schema.shape)
	.extend(step3Schema.shape)
	.extend(step4Schema.shape);

type FormValues = z.infer<typeof formSchema>;

const steps = [
	{
		title: "Acesso",
		description: "Dados de acesso da conta corporativa.",
		fields: ["name", "email", "password"] as const,
	},
	{
		title: "Contato",
		description: "Canais de contato comercial da empresa. (opcional)",
		fields: ["phoneNumber", "address", "website"] as const,
	},
	{
		title: "Empresa",
		description: "Informações sobre a empresa. (opcional)",
		fields: ["description", "businessType", "discountPercentage"] as const,
	},
	{
		title: "Identidade",
		description: "Identidade visual e redes sociais da empresa. (opcional)",
		fields: [
			"avatarUrl",
			"coverImageUrl",
			"instagram",
			"facebook",
			"tiktok",
			"whatsapp",
		] as const,
	},
] satisfies {
	title: string;
	description: string;
	fields: readonly (keyof FormValues)[];
}[];

const TOTAL_STEPS = steps.length;

export function SignUpForm({
	className,
	...props
}: React.ComponentPropsWithoutRef<"div"> & { className?: string }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = React.useState(false);
	const [stepIndex, setStepIndex] = React.useState(0);

	const isLastStep = stepIndex === TOTAL_STEPS - 1;
	const currentStep = steps[stepIndex];

	const form = useForm<FormValues>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
			email: "",
			password: "",
			phoneNumber: "",
			address: "",
			website: "",
			description: "",
			businessType: "",
			discountPercentage: undefined,
			avatarUrl: "",
			coverImageUrl: "",
			instagram: "",
			facebook: "",
			tiktok: "",
			whatsapp: "",
		},
		mode: "onBlur",
	});

	async function handleNext() {
		const valid = await form.trigger(currentStep.fields, { shouldFocus: true });
		if (valid) {
			setStepIndex((i) => Math.min(i + 1, TOTAL_STEPS - 1));
		}
	}

	function handleBack() {
		setStepIndex((i) => Math.max(i - 1, 0));
	}

	async function onSubmit(data: FormValues) {
		const formData = new FormData();

		formData.append("name", data.name);
		formData.append("email", data.email);
		formData.append("password", data.password);
		if (data.phoneNumber) formData.append("phoneNumber", data.phoneNumber);
		if (data.address) formData.append("address", data.address);
		if (data.website) formData.append("website", data.website);
		if (data.description) formData.append("description", data.description);
		if (data.businessType) formData.append("businessType", data.businessType);
		if (data.discountPercentage !== undefined) {
			formData.append("discountPercentage", String(data.discountPercentage));
		}
		if (data.avatarUrl) formData.append("avatarUrl", data.avatarUrl);
		if (data.coverImageUrl)
			formData.append("coverImageUrl", data.coverImageUrl);

		const socialMediaLinks = {
			instagram: data.instagram || undefined,
			facebook: data.facebook || undefined,
			tiktok: data.tiktok || undefined,
			whatsapp: data.whatsapp || undefined,
		};
		if (Object.values(socialMediaLinks).some(Boolean)) {
			formData.append("socialMediaLinks", JSON.stringify(socialMediaLinks));
		}

		setIsLoading(true);
		const promise = SignUp(formData).finally(() => setIsLoading(false));

		toast.promise(promise, {
			loading: "Criando sua conta...",
			success: () => {
				router.push("/auth/login");
				return {
					message: `Enviamos um email para ${data.email} com um link para ativar sua conta.`,
				};
			},
			error: (error) => {
				const message =
					error instanceof Error
						? error.message
						: "Erro desconhecido ao criar conta.";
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
		<Card className="w-full sm:max-w-lg" {...props}>
			<CardHeader>
				<CardTitle>Cadastro de parceiro</CardTitle>
				<CardDescription>{currentStep.description}</CardDescription>

				<div className="mt-4 flex items-center gap-2">
					{steps.map((step, index) => (
						<div key={step.title} className="flex flex-1 items-center gap-2">
							<div
								className={
									"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors " +
									(index <= stepIndex
										? "bg-primary text-primary-foreground"
										: "bg-muted text-muted-foreground")
								}
							>
								{index + 1}
							</div>
							{index < steps.length - 1 && (
								<div
									className={
										"h-0.5 flex-1 rounded transition-colors " +
										(index < stepIndex ? "bg-primary" : "bg-muted")
									}
								/>
							)}
						</div>
					))}
				</div>
				<p className="text-xs text-muted-foreground">
					Etapa {stepIndex + 1} de {TOTAL_STEPS} · {currentStep.title}
				</p>
			</CardHeader>

			<CardContent>
				<form
					id="form-sign-up"
					onSubmit={
						isLastStep ? form.handleSubmit(onSubmit) : (e) => e.preventDefault()
					}
				>
					<FieldGroup className="flex flex-col gap-4">
						{stepIndex === 0 && (
							<>
								<Controller
									name="name"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-name">
												Nome da empresa
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-name"
												type="text"
												autoFocus
												aria-invalid={fieldState.invalid}
												placeholder="Nome da empresa ou Instituição"
												autoComplete="organization"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="email"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-email">
												Email corporativo
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-email"
												type="email"
												aria-invalid={fieldState.invalid}
												placeholder="contato@suaempresa.com"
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
											<FieldLabel htmlFor="form-sign-up-password">
												Senha
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-password"
												type="password"
												aria-invalid={fieldState.invalid}
												placeholder="••••••••"
												autoComplete="new-password"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
							</>
						)}

						{stepIndex === 1 && (
							<>
								<Controller
									name="phoneNumber"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-phone">
												Telefone comercial (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-phone"
												type="tel"
												autoFocus
												aria-invalid={fieldState.invalid}
												placeholder="932 321 321"
												autoComplete="tel"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="address"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-address">
												Endereço comercial (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-address"
												type="text"
												aria-invalid={fieldState.invalid}
												placeholder="Rua, número, bairro, cidade"
												autoComplete="street-address"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="website"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-website">
												Website (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-website"
												type="url"
												aria-invalid={fieldState.invalid}
												placeholder="https://seunegocio.com"
												autoComplete="url"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
							</>
						)}

						{stepIndex === 2 && (
							<>
								<Controller
									name="businessType"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-business-type">
												Segmento de atuação (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-business-type"
												type="text"
												autoFocus
												aria-invalid={fieldState.invalid}
												placeholder="Alimentação, beleza, varejo, etc."
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="description"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-description">
												Descrição da empresa (opcional)
											</FieldLabel>
											<Textarea
												{...field}
												id="form-sign-up-description"
												aria-invalid={fieldState.invalid}
												placeholder="Fale um pouco sobre a atuação da sua empresa"
												rows={4}
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="discountPercentage"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-discount">
												Desconto oferecido (%) (opcional)
											</FieldLabel>
											<Input
												id="form-sign-up-discount"
												type="number"
												min={0}
												max={100}
												name={field.name}
												onBlur={field.onBlur}
												ref={field.ref}
												value={field.value ?? ""}
												onChange={(e) =>
													field.onChange(
														e.target.value === ""
															? undefined
															: e.target.valueAsNumber,
													)
												}
												aria-invalid={fieldState.invalid}
												placeholder="0"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
							</>
						)}

						{stepIndex === 3 && (
							<>
								<Controller
									name="avatarUrl"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-avatar">
												Logotipo (URL) (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-avatar"
												type="url"
												autoFocus
												aria-invalid={fieldState.invalid}
												placeholder="https://.../logotipo.png"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="coverImageUrl"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-cover">
												Imagem de capa (URL) (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-cover"
												type="url"
												aria-invalid={fieldState.invalid}
												placeholder="https://.../imagem-capa.png"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="instagram"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-instagram">
												Instagram (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-instagram"
												type="text"
												aria-invalid={fieldState.invalid}
												placeholder="@seunegocio"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="facebook"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-facebook">
												Facebook (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-facebook"
												type="text"
												aria-invalid={fieldState.invalid}
												placeholder="facebook.com/seunegocio"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="tiktok"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-tiktok">
												TikTok (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-tiktok"
												type="text"
												aria-invalid={fieldState.invalid}
												placeholder="@seunegocio"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
								<Controller
									name="whatsapp"
									control={form.control}
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor="form-sign-up-whatsapp">
												WhatsApp (opcional)
											</FieldLabel>
											<Input
												{...field}
												id="form-sign-up-whatsapp"
												type="tel"
												aria-invalid={fieldState.invalid}
												placeholder="923 321 321"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>
							</>
						)}
					</FieldGroup>
				</form>
			</CardContent>

			<CardFooter className="flex-col gap-2">
				<Field orientation="horizontal" className="w-full gap-2">
					{stepIndex > 0 && (
						<Button
							type="button"
							variant="outline"
							className="flex-1"
							onClick={handleBack}
							disabled={isLoading}
						>
							Voltar
						</Button>
					)}
					{!isLastStep ? (
						<Button type="button" className="flex-1" onClick={handleNext}>
							Próximo
						</Button>
					) : (
						<Button
							type="button"
							className="flex-1"
							disabled={isLoading}
							onClick={form.handleSubmit(onSubmit)}
						>
							{isLoading && <Spinner />}
							Concluir cadastro
						</Button>
					)}
				</Field>
				<Link
					href="/auth/login"
					className="text-sm text-muted-foreground hover:underline"
				>
					Já tem uma conta? Entre
				</Link>
			</CardFooter>
		</Card>
	);
}
