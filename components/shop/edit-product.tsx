"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { UpdateProduct } from "@/lib/actions";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "../ui/button";
import { Product } from "./types";

const formSchema = z.object({
  name: z.string().min(1, "O nome do produto é obrigatório."),
  description: z.string().optional(),
  price: z.coerce
    .number("Informe um preço válido.")
    .positive("O preço deve ser maior que zero."),
  category: z.string().optional(),
  stock: z.coerce
    .number()
    .int("O estoque deve ser um número inteiro.")
    .nonnegative("O estoque não pode ser negativo.")
    .optional(),
  discountPercentage: z.coerce
    .number()
    .min(0, "O desconto não pode ser negativo.")
    .max(100, "O desconto não pode ser maior que 100%.")
    .optional(),
  imageUrl: z
    .string()
    .url("Informe uma URL de imagem válida.")
    .optional()
    .or(z.literal("")),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface EditProductProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  onSubmitStart: () => void;
  onSubmitEnd: () => void;
}

export function EditProduct({
  product,
  open,
  onOpenChange,
  isLoading,
  onSubmitStart,
  onSubmitEnd,
}: EditProductProps) {
  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product.name,
      description: product.description ?? "",
      price: product.price,
      category: product.category ?? "",
      stock: product.stock,
      discountPercentage: product.discountPercentage,
      imageUrl: product.imageUrl ?? "",
    },
  });

  // Garante que o formulário reflita o produto correto caso o usuário
  // abra a edição de um card diferente sem a página remontar o componente.
  useEffect(() => {
    if (open) {
      form.reset({
        name: product.name,
        description: product.description ?? "",
        price: product.price,
        category: product.category ?? "",
        stock: product.stock,
        discountPercentage: product.discountPercentage,
        imageUrl: product.imageUrl ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  async function onSubmit(data: FormOutput) {
    // O backend valida o body com productResponseSchema (JSON tipado),
    // então precisa ir number/null de verdade — não FormData com strings.
    const payload = {
      name: data.name,
      description: data.description || null,
      price: data.price,
      category: data.category || null,
      stock: data.stock ?? null,
      discountPercentage: data.discountPercentage ?? null,
      imageUrl: data.imageUrl || null,
      partnerId: product.partnerId, // obrigatório no schema
      isActive: product.isActive,
    };

    onSubmitStart();
    const promise = UpdateProduct(product.id, payload).finally(onSubmitEnd);

    toast.promise(promise, {
      loading: "Salvando alterações...",
      success: () => {
        onOpenChange(false);
        return {
          message: "Produto atualizado com sucesso:",
        };
      },
      error: (error) => {
        const message =
          error instanceof Error
            ? error.message
            : "Erro desconhecido ao atualizar produto.";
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
        "--border-radius": "calc(var(--radius) + 4px)",
      } as React.CSSProperties,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar produto</DialogTitle>
          <DialogDescription>
            Atualize os dados do produto e salve as alterações.
          </DialogDescription>
        </DialogHeader>

        <form id={`form-edit-product-${product.id}`} onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`form-edit-product-name-${product.id}`}>
                    Nome
                  </FieldLabel>
                  <Input
                    {...field}
                    id={`form-edit-product-name-${product.id}`}
                    autoFocus
                    aria-invalid={fieldState.invalid}
                    placeholder="Óculos de sol retrô"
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
                  <FieldLabel htmlFor={`form-edit-product-description-${product.id}`}>
                    Descrição
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`form-edit-product-description-${product.id}`}
                    aria-invalid={fieldState.invalid}
                    placeholder="Descreva o produto..."
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="price"
                control={form.control}
                render={({ field: { value, ...fieldProps }, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`form-edit-product-price-${product.id}`}>
                      Preço
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id={`form-edit-product-price-${product.id}`}
                      type="number"
                      step="0.01"
                      min="0"
                      aria-invalid={fieldState.invalid}
                      placeholder="19.99"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="stock"
                control={form.control}
                render={({ field: { value, ...fieldProps }, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`form-edit-product-stock-${product.id}`}>
                      Estoque
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id={`form-edit-product-stock-${product.id}`}
                      type="number"
                      min="0"
                      aria-invalid={fieldState.invalid}
                      placeholder="0"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="category"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`form-edit-product-category-${product.id}`}>
                      Categoria
                    </FieldLabel>
                    <Input
                      {...field}
                      id={`form-edit-product-category-${product.id}`}
                      aria-invalid={fieldState.invalid}
                      placeholder="Acessórios"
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
                render={({ field: { value, ...fieldProps }, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`form-edit-product-discount-${product.id}`}>
                      Desconto (%)
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id={`form-edit-product-discount-${product.id}`}
                      type="number"
                      min="0"
                      max="100"
                      aria-invalid={fieldState.invalid}
                      placeholder="10"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="imageUrl"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`form-edit-product-image-${product.id}`}>
                    URL da imagem
                  </FieldLabel>
                  <Input
                    {...field}
                    id={`form-edit-product-image-${product.id}`}
                    type="url"
                    aria-invalid={fieldState.invalid}
                    placeholder="https://exemplo.com/imagem.jpg"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Field orientation="horizontal">
            <Button
              type="submit"
              form={`form-edit-product-${product.id}`}
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? <Spinner /> : "Salvar alterações"}
            </Button>
          </Field>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}