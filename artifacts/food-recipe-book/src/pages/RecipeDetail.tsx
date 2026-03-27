import { useLocation } from "wouter";
import { useGetRecipe, useDeleteRecipe } from "@workspace/api-client-react";
import { Clock, Users, Flame, ChefHat, Edit, Trash2, ArrowLeft, Loader2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { formatTime } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function RecipeDetail({ params }: { params: { id: string } }) {
  const recipeId = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: recipe, isLoading, isError } = useGetRecipe(recipeId, {
    query: { enabled: !isNaN(recipeId) }
  });

  const deleteMutation = useDeleteRecipe({
    mutation: {
      onSuccess: () => {
        toast({ title: "Recipe deleted", description: "Your recipe has been removed." });
        setLocation("/recipes");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete recipe", variant: "destructive" });
      }
    }
  });

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this recipe? This cannot be undone.")) {
      deleteMutation.mutate({ id: recipeId });
    }
  };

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
          <h2 className="text-3xl font-display font-bold text-foreground mb-4">Recipe Not Found</h2>
          <p className="text-muted-foreground mb-8">The recipe you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => setLocation("/recipes")} className="px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90">
            Back to Recipes
          </button>
        </div>
      </AppLayout>
    );
  }

  // fallback recipe image
  const imageUrl = recipe.imageUrl || `https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200&q=80&auto=format&fit=crop`;

  return (
    <AppLayout>
      {/* Header Image & Basic Info */}
      <div className="relative">
        <div className="h-[40vh] md:h-[50vh] lg:h-[60vh] w-full relative">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <img src={imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
          
          <div className="absolute top-6 left-6 z-20">
            <button 
              onClick={() => setLocation("/recipes")}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white px-4 py-2 rounded-full font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-32 md:-mt-40">
          <div className="bg-card rounded-3xl p-8 md:p-12 shadow-2xl border border-border/50">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-bold flex items-center gap-2">
                <span>{recipe.categoryEmoji}</span> {recipe.categoryName}
              </span>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setLocation(`/recipes/${recipe.id}/edit`)}
                  className="p-2.5 bg-muted text-foreground hover:bg-primary/20 hover:text-primary rounded-full transition-colors"
                  title="Edit Recipe"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="p-2.5 bg-muted text-foreground hover:bg-destructive/20 hover:text-destructive rounded-full transition-colors"
                  title="Delete Recipe"
                >
                  {deleteMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              {recipe.title}
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 text-balance">
              {recipe.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 pt-8 border-t border-border/60">
              <div className="flex flex-col gap-1 text-center items-center">
                <Clock className="w-6 h-6 text-primary mb-1" />
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Prep</span>
                <span className="font-semibold text-lg">{formatTime(recipe.prepTime)}</span>
              </div>
              <div className="flex flex-col gap-1 text-center items-center">
                <Flame className="w-6 h-6 text-accent mb-1" />
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Cook</span>
                <span className="font-semibold text-lg">{formatTime(recipe.cookTime)}</span>
              </div>
              <div className="flex flex-col gap-1 text-center items-center">
                <Users className="w-6 h-6 text-secondary mb-1" />
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Serves</span>
                <span className="font-semibold text-lg">{recipe.servings}</span>
              </div>
              <div className="flex flex-col gap-1 text-center items-center">
                <ChefHat className="w-6 h-6 text-foreground mb-1" />
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Level</span>
                <span className="font-semibold text-lg">{recipe.difficulty}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ingredients & Steps */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Ingredients */}
          <div className="lg:col-span-4">
            <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10 sticky top-28">
              <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm">
                  {recipe.ingredients.length}
                </span>
                Ingredients
              </h2>
              <ul className="space-y-4">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex gap-3 text-foreground leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Steps */}
          <div className="lg:col-span-8">
            <h2 className="font-display text-3xl font-bold mb-8">Instructions</h2>
            <div className="space-y-10">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-6 group">
                  <div className="shrink-0 flex flex-col items-center">
                    <span className="w-12 h-12 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center font-display font-bold text-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      {idx + 1}
                    </span>
                    {idx !== recipe.steps.length - 1 && (
                      <div className="w-0.5 h-full bg-border/80 mt-4" />
                    )}
                  </div>
                  <div className="pt-2 pb-8 text-lg text-foreground leading-relaxed">
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </AppLayout>
  );
}
