import { useLocation } from "wouter";
import { useCreateRecipe } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import { useToast } from "@/hooks/use-toast";

export default function AddRecipe() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const createMutation = useCreateRecipe({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Recipe Created!", description: "Your new recipe has been added." });
        setLocation(`/recipes/${data.id}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create recipe. Please check your inputs.", variant: "destructive" });
      }
    }
  });

  return (
    <AppLayout>
      <div className="bg-primary/5 py-12 border-b border-border/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Add a New Recipe
          </h1>
          <p className="text-muted-foreground text-lg">
            Share your culinary secrets with the world. Fill out the details below.
          </p>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <RecipeForm 
          onSubmit={(data) => createMutation.mutate({ data })} 
          isPending={createMutation.isPending} 
        />
      </div>
    </AppLayout>
  );
}
