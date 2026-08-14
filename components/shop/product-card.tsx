"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { Product } from "./types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { DotsThreeIcon } from "@phosphor-icons/react";
import { DeleteProduct } from "@/lib/actions";
import { baseUrl } from "@/lib/constants";
import { EditProduct } from "./edit-product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { mutate } = useSWRConfig();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // mesma key usada pelo useSWR em page.tsx (`${baseUrl}/partners/${partnerId}`)
  const partnerKey = `${baseUrl}/partners/${product.partnerId}`;

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await DeleteProduct(product.id);
      toast.success("Produto excluído com sucesso.");
      setDeleteOpen(false);
      mutate(partnerKey);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro desconhecido ao excluir produto.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" />}
          className="absolute right-1 bottom-1 z-10"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <DotsThreeIcon className="size-5 text-accent-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setEditOpen(true);
              }}
            >
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDeleteOpen(true);
              }}
            >
              Deletar
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Link href={`/products/${product.id}`} className="">
        <Card className="gap-2 hover:bg-accent h-full flex flex-col justify-between -z-10">
          <CardHeader>
            <div className="relative w-full h-40 rounded overflow-hidden">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
            <CardTitle className="mt-2 text-lg">{product.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-500 dark:text-zinc-300 line-clamp-2">
              {product.description}
            </p>
            <p className="mt-3">
              <span className="font-bold">${product.price.toFixed(2)}</span>
              {product.discountPercentage > 0 && (
                <>
                  {" • "}
                  <span className="text-emerald-500 font-bold text-sm">
                    Desconto {product.discountPercentage}%
                  </span>
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </Link>

      <EditProduct
        product={product}
        open={editOpen}
        onOpenChange={setEditOpen}
        isLoading={isSaving}
        onSubmitStart={() => setIsSaving(true)}
        onSubmitEnd={() => {
          setIsSaving(false);
          mutate(partnerKey);
        }}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir produto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &quot;{product.name}&quot;? Essa ação não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isDeleting}
              variant={"destructive"}
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}