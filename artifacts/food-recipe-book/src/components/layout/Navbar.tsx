import { Link, useRoute } from "wouter";
import { ChefHat, Search, BookOpen, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isHome] = useRoute("/");
  const [isRecipes] = useRoute("/recipes");
  const [isCategories] = useRoute("/categories");

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 group-hover:-translate-y-0.5 transition-transform">
              <ChefHat className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground group-hover:text-primary transition-colors">
              FlavorFolio
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link 
              href="/" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                isHome ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              Home
            </Link>
            <Link 
              href="/recipes" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary flex items-center gap-1.5",
                isRecipes ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              <BookOpen className="w-4 h-4" />
              Browse Recipes
            </Link>
            <Link 
              href="/categories" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary flex items-center gap-1.5",
                isCategories ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              <Search className="w-4 h-4" />
              Categories
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/recipes/new" 
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Add Recipe
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
