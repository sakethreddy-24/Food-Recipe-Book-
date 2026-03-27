import { ReactNode } from "react";
import { Navbar } from "./Navbar";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pb-16">
        {children}
      </main>
      <footer className="border-t border-border/60 bg-white/50 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-display text-xl font-semibold text-foreground mb-4">FlavorFolio</p>
          <p className="text-muted-foreground text-sm">
            Discover, cook, and share the best recipes.
          </p>
        </div>
      </footer>
    </div>
  );
}
