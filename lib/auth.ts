import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import type { CurrentUser, ParticipantType } from "./chat-types";

/**
 * Lê a sessão atual do Supabase e extrai userId/userType.
 *
 * PRÉ-REQUISITO: o backend precisa gravar `userId` e `userType`
 * em `user_metadata` no momento em que a conta é criada (rota /adm
 * ou equivalente), por exemplo via:
 *
 *   supabaseAdmin.auth.admin.updateUserById(authUserId, {
 *     user_metadata: { userId: profile.id, userType: "STUDENT" },
 *   })
 *
 * Isso evita uma consulta extra para descobrir o perfil a cada
 * requisição — o dado já vem dentro da sessão.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
	const cookieStore = await cookies();
	const supabase = createClient(cookieStore);

	const {
		data: { user },
		error,
	} = await supabase.auth.getUser();

	if (error || !user) {
		return null;
	}

	// administrator.id / employee.id / student.id são sempre o mesmo id
	// do usuário no Supabase Auth (ver create.ts de cada recurso)
	const userId = user.id;
	const userType = user.user_metadata?.userType as ParticipantType | undefined;

	if (!userType) {
		throw new Error(
			"userType não encontrado em user_metadata do Supabase. Ajuste o fluxo de criação de conta para gravar userId/userType na sessão.",
		);
	}

	return { userId, userType };
}