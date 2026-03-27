import { Link } from "wouter";
import { Clock, Users, Flame } from "lucide-react";
import { type Recipe } from "@workspace/api-client-react";
import { formatTime } from "@/lib/utils";
import { motion } from "framer-motion";

export function RecipeCard({ recipe, index = 0 }: { recipe: Recipe; index?: number }) {
  // Use user-provided image or a beautiful placeholder
  const imageUrl = recipe.imageUrl || `https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80&auto=format&fit=crop`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full"
    >
      <Link href={`/recipes/${recipe.id}`} className="block relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 z-10" />
        <img 
          src={imageUrl} 
          alt={recipe.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 z-20 flex gap-2">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-foreground shadow-sm flex items-center gap-1.5">
            <span>{recipe.categoryEmoji}</span>
            {recipe.categoryName}
          </span>
        </div>
      </Link>
      
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4 mb-2">
          <Link href={`/recipes/${recipe.id}`} className="block">
            <h3 className="font-display font-bold text-xl text-foreground group-hover:text-primary transition-colors line-clamp-2">
              {recipe.title}
            </h3>
          </Link>
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase shrink-0
            ${recipe.difficulty === 'Easy' ? 'bg-secondary/10 text-secondary' : 
              recipe.difficulty === 'Medium' ? 'bg-accent/15 text-accent-foreground' : 
              'bg-destructive/10 text-destructive'}`}>
            {recipe.difficulty}
          </span>
        </div>
        
        <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
          {recipe.description}
        </p>
        
        <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground pt-4 border-t border-border/50 mt-auto">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary" />
            <span>{formatTime(recipe.prepTime + recipe.cookTime)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-secondary" />
            <span>{recipe.servings} serv</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <Flame className="w-4 h-4 text-accent" />
            <span>{recipe.ingredients.length} ingr</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
