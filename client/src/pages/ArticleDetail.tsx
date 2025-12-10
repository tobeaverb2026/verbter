import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { CommentSection } from "@/components/CommentSection";
import { DonationSection } from "@/components/DonationSection";
import { ShareButtons } from "@/components/ShareButtons";
import { Heart, Clock, ArrowLeft, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { getVisitorId } from "@/lib/visitorId";
import type { Article } from "@shared/schema";

const categoryColors: Record<string, string> = {
  relationship: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  life: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  philosophy: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

export default function ArticleDetail() {
  const [, params] = useRoute("/article/:id");
  const articleId = params?.id || "";
  const visitorId = getVisitorId();

  const { data: article, isLoading } = useQuery<Article>({
    queryKey: ["/api/articles", articleId],
    enabled: !!articleId,
  });

  const { data: likedData } = useQuery<{ liked: boolean }>({
    queryKey: ["/api/articles", articleId, "liked", { visitorId }],
    queryFn: async () => {
      const res = await fetch(`/api/articles/${articleId}/liked?visitorId=${visitorId}`);
      return res.json();
    },
    enabled: !!articleId,
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      const endpoint = likedData?.liked ? "unlike" : "like";
      await apiRequest("POST", `/api/articles/${articleId}/${endpoint}`, { visitorId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles", articleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles", articleId, "liked"] });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-6 w-1/3" />
        <div className="space-y-4 pt-8">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <h1 className="text-2xl font-semibold mb-4">Article not found</h1>
        <p className="text-muted-foreground mb-6">
          The article you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto py-12">
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      <header className="space-y-4 mb-12">
        <Badge 
          variant="secondary" 
          className={categoryColors[article.category] || ""}
          data-testid="badge-article-category"
        >
          {article.category}
        </Badge>

        <h1 
          className="text-3xl md:text-4xl font-bold leading-tight"
          data-testid="text-article-title"
        >
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {article.readTime} min read
          </span>
          <span>{format(new Date(article.publishedAt), "MMMM d, yyyy")}</span>
        </div>
      </header>

      <div 
        className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-semibold prose-p:leading-relaxed prose-p:text-foreground/90"
        data-testid="text-article-content"
      >
        {article.content.split('\n\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mt-12 pt-6 border-t border-border">
        <Button
          variant={likedData?.liked ? "default" : "outline"}
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          data-testid="button-like-article"
        >
          {likeMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Heart className={`w-4 h-4 mr-2 ${likedData?.liked ? "fill-current" : ""}`} />
          )}
          {article.likesCount} {article.likesCount === 1 ? "Like" : "Likes"}
        </Button>
        
        <ShareButtons title={article.title} />
      </div>

      <Separator className="my-12" />

      <DonationSection articleId={articleId} />

      <Separator className="my-12" />

      <CommentSection articleId={articleId} />
    </article>
  );
}
