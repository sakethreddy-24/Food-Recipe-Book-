import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListRecipes, useListCategories } from "@workspace/api-client-react";
import { Search, Loader2, FilterX } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { RecipeCard } from "@/components/recipe/RecipeCard";

export default function Recipes() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";

  const [search, setSearch] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  // Debounce search query
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: recipes, isLoading: loadingRecipes } = useListRecipes({
    search: debouncedSearch || undefined,
    category: activeCategory || undefined,
  });

  const { data: categories } = useListCategories();

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("");
  };

  return (
    <AppLayout>
      <div className="bg-primary/5 py-12 border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Browse Recipes
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore our collection of mouth-watering recipes. Filter by category or search for specific ingredients.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar / Filters */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="sticky top-28 space-y-8">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-3">Search</h3>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search recipes..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-card border border-border/80 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-3">Categories</h3>
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => setActiveCategory("")}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeCategory === "" ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"}`}
                  >
                    All Categories
                  </button>
                  {categories?.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.name)}
                      className={`text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${activeCategory === cat.name ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"}`}
                    >
                      <span>{cat.emoji}</span> {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {(search || activeCategory) && (
                <button 
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm text-destructive font-medium hover:bg-destructive/10 px-3 py-2 rounded-lg transition-colors w-full"
                >
                  <FilterX className="w-4 h-4" /> Clear Filters
                </button>
              )}
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {loadingRecipes ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              </div>
            ) : recipes && recipes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {recipes.map((recipe, idx) => (
                  <RecipeCard key={recipe.id} recipe={recipe} index={idx} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-card rounded-3xl border border-border/50 border-dashed">
                <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="text-xl font-display font-bold text-foreground mb-2">No recipes found</h3>
                <p className="text-muted-foreground mb-6">We couldn't find anything matching your filters.</p>
                <button 
                  onClick={clearFilters}
                  className="px-6 py-2.5 bg-primary/10 text-primary font-semibold rounded-full hover:bg-primary/20 transition-colors inline-block"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
