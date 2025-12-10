import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Clock } from "lucide-react";
import type { Article } from "@shared/schema";
import { format } from "date-fns";

interface ArticleCardProps {
  article: Article;
}

const categoryColors: Record<string, string> = {
  relationship: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  life: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  philosophy: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link href={`/article/${article.id}`}>
      <Card 
        className="group cursor-pointer transition-all duration-200 hover-elevate border-border"
        data-testid={`card-article-${article.id}`}
      >
        <CardHeader className="pb-3">
          <Badge 
            variant="secondary" 
            className={`w-fit text-xs ${categoryColors[article.category] || ""}`}
            data-testid={`badge-category-${article.id}`}
          >
            {article.category}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          <h2 
            className="text-xl font-semibold leading-tight line-clamp-2 group-hover:text-primary/80 transition-colors"
            data-testid={`text-title-${article.id}`}
          >
            {article.title}
          </h2>
          <p 
            className="text-muted-foreground text-sm leading-relaxed line-clamp-3"
            data-testid={`text-excerpt-${article.id}`}
          >
            {article.excerpt}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readTime} min read
            </span>
            <span>{format(new Date(article.publishedAt), "MMM d, yyyy")}</span>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              {article.likesCount}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
