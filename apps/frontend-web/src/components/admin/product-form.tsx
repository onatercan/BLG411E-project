"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateProductRequestSchema,
  UpdateProductRequestSchema,
  CreateProductRequest,
  UpdateProductRequest,
} from "@shared/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";

type ProductFormValues = CreateProductRequest | UpdateProductRequest;

interface ProductFormProps {
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (data: ProductFormValues) => Promise<void>;
  isLoading?: boolean;
  isEdit?: boolean;
}

export function ProductForm({
  defaultValues,
  onSubmit,
  isLoading,
  isEdit,
}: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(
      isEdit ? UpdateProductRequestSchema : CreateProductRequestSchema
    ),
    defaultValues: defaultValues || {
      name: "",
      description: "",
      price: 0,
      stock: 0,
      images: [],
      variants: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" {...form.register("name")} />
          {form.formState.errors.name && (
            <p className="text-sm text-destructive">
              {form.formState.errors.name.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Base Price ($)</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            {...form.register("price", { valueAsNumber: true })}
          />
          {form.formState.errors.price && (
            <p className="text-sm text-destructive">
              {form.formState.errors.price.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" {...form.register("category")} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stock">Total Stock</Label>
          <Input
            id="stock"
            type="number"
            {...form.register("stock", { valueAsNumber: true })}
          />
        </div>

      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...form.register("description")}
          className="min-h-[100px]"
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">
            {form.formState.errors.description.message as string}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Images (URLs, comma separated)</Label>
        <Input
          placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
          onChange={(e) => {
            const urls = e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            form.setValue("images", urls);
          }}
          defaultValue={defaultValues?.images?.join(", ")}
        />
      </div>

      <div className="space-y-4 border-2 border-black p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold uppercase">Variants</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({
                sku: "",
                size: "",
                color: "",
                stockQuantity: 0,
                priceModifier: 0,
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Variant
          </Button>
        </div>

        {fields.map((field, index) => (
          <div
            key={field.id}
            className="grid gap-4 md:grid-cols-6 items-end border-b pb-4"
          >
            {/* Hidden ID input for updates */}
            <input type="hidden" {...form.register(`variants.${index}.id`)} />

            <div className="space-y-2 md:col-span-2">
              <Label>SKU</Label>
              <Input
                {...form.register(`variants.${index}.sku`)}
                placeholder="SKU-123"
              />
            </div>
            <div className="space-y-2">
              <Label>Size</Label>
              <Input
                {...form.register(`variants.${index}.size`)}
                placeholder="42"
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <Input
                {...form.register(`variants.${index}.color`)}
                placeholder="Red"
              />
            </div>
            <div className="space-y-2">
              <Label>Stock</Label>
              <Input
                type="number"
                {...form.register(`variants.${index}.stockQuantity`, {
                  valueAsNumber: true,
                })}
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => remove(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Button
        type="submit"
        className="w-full md:w-auto rounded-none uppercase font-bold"
        disabled={isLoading}
      >
        {isLoading ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
      </Button>
    </form>
  );
}

