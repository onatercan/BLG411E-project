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
          <select
            id="category"
            {...form.register("category")}
            className="h-9 px-3 pr-8 border border-input bg-background text-sm rounded-none uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-ring appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%23666%22%20d%3D%22M6%209L1%204h10z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[length:12px_12px] bg-[right_0.75rem_center] w-full"
          >
            <option value="">Select Category</option>
            <option value="Running Shoes">Running Shoes</option>
            <option value="Basketball Shoes">Basketball Shoes</option>
            <option value="Lifestyle Shoes">Lifestyle Shoes</option>
            <option value="Training Shoes">Training Shoes</option>
            <option value="Sneakers">Sneakers</option>
          </select>
          {form.formState.errors.category && (
            <p className="text-sm text-destructive">
              {form.formState.errors.category.message as string}
            </p>
          )}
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

