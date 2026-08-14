"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import {
  StarIcon,
  ArrowUpRightIcon,
  InstagramLogoIcon,
  FacebookLogoIcon,
  XLogoIcon,
  LinkedinLogoIcon,
} from "@phosphor-icons/react";

import { baseUrl } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { Partner } from "@/components/shop/types";
import { ProductCard } from "@/components/shop/product-card";
import { EditContact } from "./edit-contact";
import { EditDescription } from "./edit-description";
import { EditBasicInfo } from "./edit-basic-info";
import { EditCoverAvatar } from "./edit-cover-avatar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function ProfileContent() {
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

  const {
    data: partner,
    isLoading,
    error,
  } = useSWR<Partner>(
    partnerId ? `${baseUrl}/partners/${partnerId}` : null,
    fetcher
  );

  if (isLoading || !partnerId) {
    return (
      <p className="mt-4 text-muted-foreground text-center">
        Carregando perfil...
      </p>
    );
  }

  if (error || !partner) {
    return (
      <p className="text-destructive mt-4 text-center">
        Erro ao carregar perfil do parceiro.
      </p>
    );
  }

  return (
    <div className="flex flex-col h-full w-4/5 items-center justify-starIcont relative m-auto pb-16">
      <header className="w-full relative">
        <div className="w-full h-60 overflow-hidden relative rounded-xl border border-zinc-200 dark:border-zinc-800">
          <Image
            src={partner.coverImageUrl || "/cover.png"}
            fill
            alt={partner.name}
            className="object-cover"
          />
          <EditCoverAvatar
            partner={partner}
            className="absolute top-3 right-3 z-10 bg-background/80 backdrop-blur-sm"
          />
        </div>

        <div className="flex items-end gap-6 px-10 relative -mt-10">
          {partner.avatarUrl && (
            <div className="relative size-40 rounded-full border-4 border-background overflow-hidden bg-background">
              <Image
                src={partner.avatarUrl}
                alt={partner.name}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="flex flex-col gap-1 pb-2 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">{partner.name}</h1>
              <EditBasicInfo partner={partner} />
            </div>
            {partner.businessType && (
              <p className="text-base text-zinc-600 dark:text-zinc-400">
                {partner.businessType}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm mt-1">
              {partner.discountPercentage > 0 && (
                <p className="text-[#00B4D8] font-bold">
                  Desconto de {partner.discountPercentage}% em produtos
                </p>
              )}
              {/* Avaliação Estática (como na imagem) */}
              <div className="flex items-center gap-1.5 text-zinc-500">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      size={16}
                      key={i}
                      className="text-[#FFB800] fill-[#FFB800]"
                    />
                  ))}
                </div>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  0,0
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contact and Social Media Container */}
      <section className="w-full flex items-center justify-between gap-6 px-10 mt-10">
        <div className="flex items-center gap-8 text-sm text-zinc-900 dark:text-white font-medium">
          {partner.phoneNumber && <p>{partner.phoneNumber}</p>}

          {/* Localização (mapeado para address) */}
          {partner.address && (
            <Link href="#" className="flex items-center gap-1.5 hover:underline">
              <span>Localização</span>
              <ArrowUpRightIcon size={14} className="text-zinc-500" />
            </Link>
          )}

          {partner.website && (
            <Link
              href={partner.website}
              className="flex items-center gap-1.5 hover:underline"
            >
              <span>Website</span>
              <ArrowUpRightIcon size={14} className="text-zinc-500" />
            </Link>
          )}
          <EditContact partner={partner} />
        </div>

        {/* Redes Sociais Estáticas */}
        <div className="flex items-center gap-4 text-zinc-500">
          <Link href="#">
            <InstagramLogoIcon
              size={20}
              className="hover:text-zinc-900 dark:hover:text-white"
            />
          </Link>
          <Link href="#">
            <FacebookLogoIcon
              size={20}
              className="hover:text-zinc-900 dark:hover:text-white"
            />
          </Link>
          <Link href="#">
            <XLogoIcon
              size={20}
              className="hover:text-zinc-900 dark:hover:text-white"
            />
          </Link>
          <Link href="#">
            <LinkedinLogoIcon
              size={20}
              className="hover:text-zinc-900 dark:hover:text-white"
            />
          </Link>
        </div>
      </section>

      {/* Description Container */}
      <section className="w-full flex items-starIcont gap-4 px-10 mt-10">
        {partner.description && (
          <p className="text-base text-zinc-900 dark:text-zinc-100 flex-1 leading-relaxed">
            {partner.description}
          </p>
        )}
        <EditDescription partner={partner} />
      </section>

      {/* Offers Container */}
      <main className="w-full px-10 mt-12 pb-16">
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-3xl font-semibold">Ofertas</h1>
          <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800"></div>
        </div>

        <div className="grid grid-cols-4 gap-6 mt-4">
          {partner.products?.length ? (
            partner.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p className="text-muted-foreground col-span-4 text-center mt-10">
              Nenhum produto cadastrado.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}