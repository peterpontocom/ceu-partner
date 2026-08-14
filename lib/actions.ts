"use server";

import { cookies } from "next/headers";
import { baseUrl } from "./constants";
import { createClient as createServerClient } from "./supabase/server";
import { AssistantChatResponse, ChatMessage } from "./types";

export async function SignIn(formData: FormData) {
	const email = formData.get("email");
	const password = formData.get("password");

	if (!email || typeof email !== "string") {
		throw new Error("Email é obrigatório.");
	}
	if (!password || typeof password !== "string") {
		throw new Error("Senha é obrigatória.");
	}

	const data = {
		email,
		password,
	};

	try {
		const response = await fetch(`${baseUrl}/login`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
		});
		if (!response.ok) {
			const errorData = await response
				.json()
				.catch(() => ({ message: "Erro ao logar" }));
			throw new Error(
				errorData.message ||
					"Não foi possível fazer o login. Verifique os dados e tente novamente",
			);
		}

		const result = await response.json();
		const session = result.session;

		if (session) {
			const cookieStore = await cookies();
			const supabase = createServerClient(cookieStore);

			const { error } = await supabase.auth.setSession({
				access_token: session.access_token,
				refresh_token: session.refresh_token,
			});

			if (error) {
				throw new Error("Erro ao sincronizar sessão de autenticação.");
			}
		}

		return result;
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error("Erro desconhecido ao entrar");
	}
}

function getRequiredString(formData: FormData, key: string, label: string) {
	const value = formData.get(key);
	if (!value || typeof value !== "string") {
		throw new Error(`${label} é obrigatório.`);
	}
	return value;
}

function getOptionalString(formData: FormData, key: string) {
	const value = formData.get(key);
	return typeof value === "string" && value.length > 0 ? value : undefined;
}

function getOptionalNumber(formData: FormData, key: string, label: string) {
	const raw = formData.get(key);
	if (typeof raw !== "string" || raw.length === 0) {
		return undefined;
	}
	const value = Number(raw);
	if (Number.isNaN(value)) {
		throw new Error(`${label} deve ser um número válido.`);
	}
	return value;
}

export async function SignUp(formData: FormData) {
	const name = getRequiredString(formData, "name", "Nome");
	const email = getRequiredString(formData, "email", "Email");
	const password = getRequiredString(formData, "password", "Senha");

	const phoneNumber = getOptionalString(formData, "phoneNumber");
	const address = getOptionalString(formData, "address");
	const website = getOptionalString(formData, "website");
	const description = getOptionalString(formData, "description");
	const businessType = getOptionalString(formData, "businessType");
	const avatarUrl = getOptionalString(formData, "avatarUrl");
	const coverImageUrl = getOptionalString(formData, "coverImageUrl");

	const discountPercentage = getOptionalNumber(
		formData,
		"discountPercentage",
		"Desconto",
	);

	const socialMediaLinksRaw = formData.get("socialMediaLinks");
	let socialMediaLinks: Record<string, string> | undefined;
	if (
		typeof socialMediaLinksRaw === "string" &&
		socialMediaLinksRaw.length > 0
	) {
		try {
			socialMediaLinks = JSON.parse(socialMediaLinksRaw);
		} catch {
			throw new Error("Redes sociais em formato inválido.");
		}
	}

	const data = {
		name,
		email,
		password,
		phoneNumber,
		address,
		description,
		businessType,
		website,
		avatarUrl,
		coverImageUrl,
		socialMediaLinks,
		discountPercentage,
	};

	try {
		const response = await fetch(`${baseUrl}/partners`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
		});
		if (!response.ok) {
			const errorData = await response
				.json()
				.catch(() => ({ message: "Erro ao criar perfil" }));
			throw new Error(
				errorData.message ||
					"Não foi possível criar seu perfil. Verifique os dados e tente novamente",
			);
		}

		return await response.json();
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error("Erro desconhecido ao criar perfil");
	}
}

export async function CreateProduct(formData: FormData) {
	const name = getRequiredString(formData, "name", "Nome do produto");
	const price = getOptionalNumber(formData, "price", "Preço");
	if (price === undefined) {
		throw new Error("Preço é obrigatório.");
	}

	const description = getOptionalString(formData, "description");
	const category = getOptionalString(formData, "category");
	const imageUrl = getOptionalString(formData, "imageUrl");
	const stock = getOptionalNumber(formData, "stock", "Estoque");
	const discountPercentage = getOptionalNumber(
		formData,
		"discountPercentage",
		"Desconto",
	);

	// O produto pertence ao parceiro logado (partnerId = id da sessão atual)
	const cookieStore = await cookies();
	const supabase = createServerClient(cookieStore);
	const {
		data: { user },
		error: userError,
	} = await supabase.auth.getUser();

	if (userError || !user) {
		throw new Error("Sessão expirada. Faça login novamente.");
	}

	const data = {
		name,
		price,
		description,
		category,
		imageUrl,
		stock,
		discountPercentage,
		partnerId: user.id,
	};

	try {
		const response = await fetch(`${baseUrl}/products`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
		});
		if (!response.ok) {
			const errorData = await response
				.json()
				.catch(() => ({ message: "Erro ao criar produto" }));
			throw new Error(
				errorData.message ||
					"Não foi possível criar o produto. Verifique os dados e tente novamente",
			);
		}

		return await response.json();
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error("Erro desconhecido ao criar produto");
	}
}

interface UpdateProductPayload {
  name: string;
  description?: string | null;
  price: number;
  category?: string | null;
  stock?: number | null;
  discountPercentage?: number | null;
  imageUrl?: string | null;
  partnerId: string;
  isActive?: boolean;
}

export async function UpdateProduct(id: string, data: UpdateProductPayload) {
  const res = await fetch(`${baseUrl}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message ?? "Erro ao atualizar produto.");
  }

  return res.json();
}

interface UpdatePartnerPayload {
  name?: string;
  phoneNumber?: string | null;
  address?: string | null;
  website?: string | null;
  description?: string | null;
  businessType?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  discountPercentage?: number | null;
}

export async function UpdatePartner(id: string, data: UpdatePartnerPayload) {
  const res = await fetch(`${baseUrl}/partners/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message ?? "Erro ao atualizar perfil.");
  }

  return res.json();
}

export async function DeleteProduct(id: string) {
  const res = await fetch(`${baseUrl}/products/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message ?? "Erro ao excluir produto.");
  }

  return true;
}

export async function sendMessageToAssistant(
	message: string,
	history: ChatMessage[],
): Promise<AssistantChatResponse> {
	if (!message || typeof message !== "string") {
		throw new Error("Mensagem é obrigatória.");
	}

	const data = {
		message,
		history: history.map(({ role, text }) => ({ role, text })),
	};

	try {
		const response = await fetch(`${baseUrl}/assistant/chat`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(data),
		});
		if (!response.ok) {
			const errorData = await response
				.json()
				.catch(() => ({ message: "Erro ao enviar mensagem ao assistente" }));
			throw new Error(
				errorData.error ||
					errorData.message ||
					"Não foi possível enviar a mensagem ao assistente. Verifique os dados e tente novamente",
			);
		}

		return (await response.json()) as AssistantChatResponse;
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error("Erro desconhecido ao enviar mensagem ao assistente");
	}
}