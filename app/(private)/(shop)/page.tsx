"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { baseUrl } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client"; // ajuste o caminho do seu client supabase frontend
import { Product } from "@/components/shop/types";
import { ProductCard } from "@/components/shop/product-card";
import { CreateNewProduct } from "@/components/shop/create-new-product";

interface PartnerDetail {
	id: string;
	name: string;
	products: Product[];
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function Page() {
	const [search, setSearch] = useState("");
	const [partnerId, setPartnerId] = useState<string | null>(null);

	useEffect(() => {
		async function getUserId() {
			const supabase = createClient();
			const { data } = await supabase.auth.getUser();
			if (data.user) {
				setPartnerId(data.user.id);
			}
		}
		getUserId();
	}, []);

	const { data, isLoading, error } = useSWR<PartnerDetail>(
		partnerId ? `${baseUrl}/partners/${partnerId}` : null,
		fetcher
	);

	const filteredProducts = data?.products?.filter((product) =>
		product.name.toLowerCase().includes(search.toLowerCase())
	);

	return (
		<div>
			<header className="flex justify-between items-center gap-10">
				<Input
					placeholder="Buscar produto por nome"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<CreateNewProduct />
			</header>

			{error && (
				<p className="text-destructive mt-4">
					Erro ao carregar parceiro e produtos: {error.message}
				</p>
			)}

			{(isLoading || !partnerId) && (
				<p className="mt-4 text-muted-foreground">Carregando produtos...</p>
			)}

			{!isLoading && partnerId && !error && filteredProducts?.length === 0 && (
				<p className="mt-4 text-muted-foreground">
					Nenhum produto encontrado.
				</p>
			)}

			<div className="grid grid-cols-4 gap-4 mt-4">
				{filteredProducts?.map((product) => (
					<ProductCard key={product.id} product={product} />
				))}
			</div>
		</div>
	);
}