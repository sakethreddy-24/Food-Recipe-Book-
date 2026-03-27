import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListRecipes, useListCategories } from "@workspace/api-client-react";
import { Search, ArrowRight, Loader2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { motion } from "framer-motion";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  
  const { data: recipes, isLoading: loadingRecipes } = useListRecipes();
  const { data: categories, isLoading: loadingCategories } = useListCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/recipes?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const featuredRecipes = recipes?.slice(0, 6) || [];

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-spices.png`}
            alt="Spices and cooking ingredients" 
            className="w-full h-full object-cover opacity-20 dark:opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-balance mx-auto mb-6 leading-tight"
          >
            Discover & Share Everyday <span className="text-primary italic">Culinary Magic</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Your personal collection of favorite recipes, crafted with love. Find exactly what you're craving today.
          </motion.p>
          
          <motion.form 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto relative flex items-center"
          >
            <div className="absolute left-4 text-muted-foreground">
              <Search className="w-6 h-6" />
            </div>
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for pizza, pasta, desserts..." 
              className="w-full pl-14 pr-32 py-5 rounded-full bg-white shadow-xl shadow-black/5 border border-border/50 text-lg focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
            />
            <button 
              type="submit"
              className="absolute right-2.5 px-6 py-2.5 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors"
            >
              Search
            </button>
          </motion.form>

          {/* Quick categories */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 flex flex-wrap justify-center gap-3"
          >
            {loadingCategories ? (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mx-auto" />
            ) : (
              categories?.slice(0, 5).map(cat => (
                <Link 
                  key={cat.id} 
                  href={`/recipes?category=${cat.name}`}
                  className="px-4 py-2 bg-white/60 backdrop-blur-md border border-border/60 rounded-full font-medium text-sm hover:bg-white hover:border-primary/30 hover:text-primary transition-all shadow-sm"
                >
                  {cat.emoji} {cat.name}
                </Link>
              ))
            )}
          </motion.div>
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl font-bold mb-2">Fresh Out The Oven</h2>
              <p className="text-muted-foreground">The latest additions to our recipe book.</p>
            </div>
            <Link 
              href="/recipes"
              className="hidden sm:flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
            >
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {loadingRecipes ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : featuredRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredRecipes.map((recipe, idx) => (
                <RecipeCard key={recipe.id} recipe={recipe} index={idx} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card rounded-3xl border border-border/50 border-dashed">
              <img src={`${import.meta.env.BASE_URL}images/empty-plate.png`} className="w-32 h-32 mx-auto mb-4 opacity-50 grayscale" alt="Empty" />
              <h3 className="text-xl font-display font-bold text-foreground mb-2">No recipes yet</h3>
              <p className="text-muted-foreground mb-6">Be the first to share a delicious recipe!</p>
              <Link href="/recipes/new" className="px-6 py-3 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors inline-block">
                Add Your First Recipe
              </Link>
            </div>
          )}
          
          <div className="mt-10 sm:hidden flex justify-center">
            <Link 
              href="/recipes"
              className="flex items-center gap-2 text-primary font-semibold px-6 py-3 bg-primary/10 rounded-full"
            >
              View All Recipes <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
