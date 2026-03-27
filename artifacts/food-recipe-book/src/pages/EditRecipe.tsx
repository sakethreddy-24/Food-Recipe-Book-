import { useLocation } from "wouter";
import { useGetRecipe, useUpdateRecipe } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function EditRecipe({ params }: { params: { id: string } }) {
  const recipeId = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: recipe, isLoading, isError } = useGetRecipe(recipeId, {
    query: { enabled: !isNaN(recipeId) }
  });

  const updateMutation = useUpdateRecipe({
    mutation: {
      onSuccess: () => {
        toast({ title: "Recipe Updated!", description: "Your changes have been saved." });
        setLocation(`/recipes/${recipeId}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update recipe.", variant: "destructive" });
      }
    }
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-40">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (isError || !recipe) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="text-3xl font-display font-bold">Recipe Not Found</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="bg-muted/30 py-12 border-b border-border/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Edit Recipe
          </h1>
          <p className="text-muted-foreground text-lg">
            Make changes to "{recipe.title}".
          </p>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <RecipeForm 
          initialData={recipe}
          onSubmit={(data) => updateMutation.mutate({ id: recipeId, data })} 
          isPending={updateMutation.isPending} 
        />
      </div>
    </AppLayout>
  );
}
