"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { CreateProduct } from "@/lib/actions";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "../ui/button";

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

export function CreateNewProduct() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "" as unknown as number,
      category: "",
      stock: "" as unknown as number,
      discountPercentage: "" as unknown as number,
      imageUrl: "",
    },
  });

  async function onSubmit(data: FormOutput) {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("price", String(data.price));
    if (data.description) formData.append("description", data.description);
    if (data.category) formData.append("category", data.category);
    if (data.stock !== undefined) formData.append("stock", String(data.stock));
    if (data.discountPercentage !== undefined) {
      formData.append("discountPercentage", String(data.discountPercentage));
    }
    if (data.imageUrl) formData.append("imageUrl", data.imageUrl);

    setIsLoading(true);
    const promise = CreateProduct(formData).finally(() => setIsLoading(false));

    toast.promise(promise, {
      loading: "Criando produto...",
      success: () => {
        form.reset();
        setOpen(false);
        router.refresh();
        return {
          message: "Produto criado com sucesso:",
        };
      },
      error: (error) => {
        const message =
          error instanceof Error
            ? error.message
            : "Erro desconhecido ao criar produto.";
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
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) form.reset();
      }}
    >
      <DialogTrigger render={<Button />}>Adicionar novo produto</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar novo produto</DialogTitle>
          <DialogDescription>
            Adicione um novo produto para a sua loja. Preencha os dados do
            produto e adicione-o à sua loja.
          </DialogDescription>
        </DialogHeader>

        <form
          id="form-create-product"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-create-product-name">
                    Nome
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-create-product-name"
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
                  <FieldLabel htmlFor="form-create-product-description">
                    Descrição
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="form-create-product-description"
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
                    <FieldLabel htmlFor="form-create-product-price">
                      Preço
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id="form-create-product-price"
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
                    <FieldLabel htmlFor="form-create-product-stock">
                      Estoque
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id="form-create-product-stock"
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
                    <FieldLabel htmlFor="form-create-product-category">
                      Categoria
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-create-product-category"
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
                    <FieldLabel htmlFor="form-create-product-discount">
                      Desconto (%)
                    </FieldLabel>
                    <Input
                      {...fieldProps}
                      value={(value as string | number | undefined) ?? ""}
                      id="form-create-product-discount"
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
                  <FieldLabel htmlFor="form-create-product-image">
                    URL da imagem
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-create-product-image"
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
              form="form-create-product"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? <Spinner /> : "Adicionar produto"}
            </Button>
          </Field>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}