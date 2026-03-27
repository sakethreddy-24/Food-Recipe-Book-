import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useListCategories, type CreateRecipeInput } from "@workspace/api-client-react";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { cn } from "@/lib/utils";

const recipeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  categoryId: z.coerce.number().min(1, "Please select a category"),
  prepTime: z.coerce.number().min(0, "Prep time cannot be negative"),
  cookTime: z.coerce.number().min(0, "Cook time cannot be negative"),
  servings: z.coerce.number().min(1, "Must serve at least 1"),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  tags: z.array(z.string()).default([]),
  ingredients: z.array(
    z.object({ value: z.string().min(2, "Ingredient cannot be empty") })
  ).min(1, "Add at least one ingredient"),
  steps: z.array(
    z.object({ value: z.string().min(5, "Step cannot be empty") })
  ).min(1, "Add at least one step"),
});

type FormValues = z.infer<typeof recipeSchema>;

interface RecipeFormProps {
  initialData?: CreateRecipeInput;
  onSubmit: (data: CreateRecipeInput) => void;
  isPending: boolean;
}

export function RecipeForm({ initialData, onSubmit, isPending }: RecipeFormProps) {
  const { data: categories = [] } = useListCategories();

  const form = useForm<FormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      categoryId: initialData?.categoryId || 0,
      prepTime: initialData?.prepTime || 15,
      cookTime: initialData?.cookTime || 30,
      servings: initialData?.servings || 4,
      difficulty: initialData?.difficulty || "Medium",
      imageUrl: initialData?.imageUrl || "",
      tags: initialData?.tags || [],
      ingredients: initialData?.ingredients?.map(i => ({ value: i })) || [{ value: "" }],
      steps: initialData?.steps?.map(s => ({ value: s })) || [{ value: "" }],
    },
  });

  const { fields: ingredientFields, append: appendIngredient, remove: removeIngredient } = useFieldArray({
    control: form.control,
    name: "ingredients",
  });

  const { fields: stepFields, append: appendStep, remove: removeStep } = useFieldArray({
    control: form.control,
    name: "steps",
  });

  const handleSubmit = (values: FormValues) => {
    // Transform back to API format
    const apiData: CreateRecipeInput = {
      ...values,
      imageUrl: values.imageUrl || null,
      ingredients: values.ingredients.map(i => i.value),
      steps: values.steps.map(s => s.value),
    };
    onSubmit(apiData);
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-white border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground placeholder:text-muted-foreground";
  const labelClass = "block text-sm font-semibold text-foreground mb-2";

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-12">
      {/* Basic Info */}
      <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border/60 shadow-sm">
        <h2 className="font-display text-2xl font-bold mb-6">Basic Information</h2>
        
        <div className="space-y-6">
          <div>
            <label className={labelClass}>Recipe Title</label>
            <input 
              {...form.register("title")} 
              className={inputClass} 
              placeholder="e.g. Classic Margherita Pizza" 
            />
            {form.formState.errors.title && (
              <p className="text-destructive text-sm mt-1">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea 
              {...form.register("description")} 
              rows={3}
              className={cn(inputClass, "resize-none")} 
              placeholder="Briefly describe what makes this recipe special..." 
            />
            {form.formState.errors.description && (
              <p className="text-destructive text-sm mt-1">{form.formState.errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Category</label>
              <select {...form.register("categoryId")} className={inputClass}>
                <option value="0" disabled>Select a category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.emoji} {cat.name}</option>
                ))}
              </select>
              {form.formState.errors.categoryId && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.categoryId.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Difficulty</label>
              <select {...form.register("difficulty")} className={inputClass}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className={labelClass}>Prep Time (mins)</label>
              <input type="number" {...form.register("prepTime")} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Cook Time (mins)</label>
              <input type="number" {...form.register("cookTime")} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Servings</label>
              <input type="number" {...form.register("servings")} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Image URL (Optional)</label>
            <input 
              {...form.register("imageUrl")} 
              className={inputClass} 
              placeholder="https://example.com/image.jpg" 
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ingredients */}
        <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border/60 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold">Ingredients</h2>
            <button 
              type="button"
              onClick={() => appendIngredient({ value: "" })}
              className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          
          <div className="space-y-3">
            {ingredientFields.map((field, index) => (
              <div key={field.id} className="flex gap-2">
                <input 
                  {...form.register(`ingredients.${index}.value`)} 
                  className={cn(inputClass, "py-2")} 
                  placeholder="e.g. 2 cups flour" 
                />
                <button 
                  type="button"
                  onClick={() => removeIngredient(index)}
                  className="p-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors shrink-0"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {form.formState.errors.ingredients && (
              <p className="text-destructive text-sm mt-2">{form.formState.errors.ingredients.message}</p>
            )}
          </div>
        </div>

        {/* Steps */}
        <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border/60 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold">Instructions</h2>
            <button 
              type="button"
              onClick={() => appendStep({ value: "" })}
              className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          
          <div className="space-y-4">
            {stepFields.map((field, index) => (
              <div key={field.id} className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-sm shrink-0 mt-1">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <textarea 
                    {...form.register(`steps.${index}.value`)} 
                    rows={2}
                    className={cn(inputClass, "py-2 resize-none")} 
                    placeholder="Describe this step..." 
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => removeStep(index)}
                  className="p-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors shrink-0"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {form.formState.errors.steps && (
              <p className="text-destructive text-sm mt-2">{form.formState.errors.steps.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-orange-500 text-primary-foreground font-bold text-lg shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Recipe
            </>
          )}
        </button>
      </div>
    </form>
  );
}
