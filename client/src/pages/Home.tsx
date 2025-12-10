import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArticleCard } from "@/components/ArticleCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Article, Category } from "@shared/schema";
import { BookOpen } from "lucide-react";

export default function Home() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const category = searchParams.get("category") as Category | null;

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles", { category }],
    queryFn: async () => {
      const url = category 
        ? `/api/articles?category=${category}` 
        : "/api/articles";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
  });

  const categoryTitles: Record<string, string> = {
    relationship: "Relationship",
    life: "Life",
    philosophy: "Philosophy",
  };

  const pageTitle = category ? categoryTitles[category] : "Recent Articles";

  return (
    <div className="min-h-screen">
      <section className="py-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-hero-title">
          {category ? categoryTitles[category] : "to be a verb"}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-hero-subtitle">
          {category 
            ? `Exploring thoughts and reflections on ${category}.`
            : "A contemplative space for thoughts on relationship, life, and philosophy."}
        </p>
      </section>

      <section className="pb-16">
        <h2 className="text-2xl font-semibold mb-8" data-testid="text-section-title">
          {pageTitle}
        </h2>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : articles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2" data-testid="grid-articles">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16" data-testid="empty-state">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No articles yet</h3>
            <p className="text-muted-foreground">
              {category 
                ? `No articles in ${category} category yet. Check back soon.`
                : "Articles will appear here once published."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
