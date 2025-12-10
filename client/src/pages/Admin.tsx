import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Trash2, Eye, Loader2, LogIn, LogOut, Calendar, FileText, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Article, ArticleStatus } from "@shared/schema";
import { format } from "date-fns";

const articleSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  content: z.string().min(50, "Content must be at least 50 characters"),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(300),
  category: z.enum(["relationship", "life", "philosophy"]),
  status: z.enum(["draft", "scheduled", "published"]),
  readTime: z.number().min(1).max(60),
  scheduledPublishAt: z.string().nullable().optional(),
});

type ArticleFormData = z.infer<typeof articleSchema>;

const categoryColors: Record<string, string> = {
  relationship: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  life: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  philosophy: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

const statusColors: Record<string, string> = {
  draft: "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  published: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const statusIcons: Record<string, typeof FileText> = {
  draft: FileText,
  scheduled: Calendar,
  published: Send,
};

export default function Admin() {
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const { toast } = useToast();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access the admin panel.",
        variant: "destructive",
      });
    }
  }, [authLoading, isAuthenticated, toast]);

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/admin/articles"],
    enabled: isAuthenticated,
  });

  const form = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: "",
      content: "",
      excerpt: "",
      category: "life",
      status: "published",
      readTime: 5,
      scheduledPublishAt: null,
    },
  });

  const watchStatus = form.watch("status");

  useEffect(() => {
    if (editingArticle) {
      form.reset({
        title: editingArticle.title,
        content: editingArticle.content,
        excerpt: editingArticle.excerpt,
        category: editingArticle.category as "relationship" | "life" | "philosophy",
        status: editingArticle.status as "draft" | "scheduled" | "published",
        readTime: editingArticle.readTime,
        scheduledPublishAt: editingArticle.scheduledPublishAt 
          ? new Date(editingArticle.scheduledPublishAt).toISOString().slice(0, 16) 
          : null,
      });
      setShowForm(true);
    }
  }, [editingArticle, form]);

  const createMutation = useMutation({
    mutationFn: async (data: ArticleFormData) => {
      const res = await apiRequest("POST", "/api/articles", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      form.reset();
      setShowForm(false);
      toast({ 
        title: "Article created", 
        description: form.getValues("status") === "published" 
          ? "Your article is now live." 
          : form.getValues("status") === "scheduled"
          ? "Your article is scheduled for publication."
          : "Your draft has been saved."
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to create article.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ArticleFormData }) => {
      const res = await apiRequest("PUT", `/api/articles/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      form.reset();
      setShowForm(false);
      setEditingArticle(null);
      toast({ title: "Article updated", description: "Your changes have been saved." });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to update article.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/articles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({ title: "Article deleted", description: "The article has been removed." });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to delete article.", variant: "destructive" });
    },
  });

  const onSubmit = (data: ArticleFormData) => {
    if (data.status !== "scheduled") {
      data.scheduledPublishAt = null;
    }
    
    if (editingArticle) {
      updateMutation.mutate({ id: editingArticle.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const estimateReadTime = (content: string) => {
    const words = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const handleNewArticle = () => {
    setEditingArticle(null);
    form.reset({
      title: "",
      content: "",
      excerpt: "",
      category: "life",
      status: "published",
      readTime: 5,
      scheduledPublishAt: null,
    });
    setShowForm(!showForm);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingArticle(null);
    form.reset();
  };

  const filterArticlesByStatus = (status: ArticleStatus) => {
    return articles.filter(a => a.status === status);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <Card>
          <CardContent className="pt-8 space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <LogIn className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold" data-testid="text-login-required">
                Admin Access Required
              </h1>
              <p className="text-muted-foreground">
                Please log in to manage articles and access the admin panel.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a href="/api/login">
                <Button className="w-full" data-testid="button-login">
                  <LogIn className="w-4 h-4 mr-2" />
                  Log in
                </Button>
              </a>
              <Link href="/">
                <Button variant="outline" className="w-full" data-testid="button-back-home">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ArticleList = ({ articleList, emptyMessage }: { articleList: Article[]; emptyMessage: string }) => (
    articleList.length > 0 ? (
      <div className="space-y-3">
        {articleList.map((article) => {
          const StatusIcon = statusIcons[article.status] || FileText;
          return (
            <Card key={article.id} className="p-4" data-testid={`card-manage-article-${article.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${categoryColors[article.category] || ""}`}
                    >
                      {article.category}
                    </Badge>
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${statusColors[article.status] || ""}`}
                    >
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {article.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(article.publishedAt), "MMM d, yyyy")}
                    </span>
                    {article.scheduledPublishAt && article.status === "scheduled" && (
                      <span className="text-xs text-blue-600 dark:text-blue-400">
                        Scheduled: {format(new Date(article.scheduledPublishAt), "MMM d, yyyy h:mm a")}
                      </span>
                    )}
                  </div>
                  <h3 className="font-medium truncate">{article.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{article.excerpt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setEditingArticle(article)}
                    data-testid={`button-edit-${article.id}`}
                  >
                    Edit
                  </Button>
                  {article.status === "published" && (
                    <Link href={`/article/${article.id}`}>
                      <Button variant="ghost" size="icon" data-testid={`button-view-${article.id}`}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => deleteMutation.mutate(article.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-${article.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    ) : (
      <p className="text-center text-muted-foreground py-8" data-testid="text-no-articles">
        {emptyMessage}
      </p>
    )
  );

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Manage Articles</h1>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <span className="text-sm text-muted-foreground" data-testid="text-user-info">
              {user.firstName || user.email || "Admin"}
            </span>
          )}
          <a href="/api/logout">
            <Button variant="outline" size="sm" data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Log out
            </Button>
          </a>
          <Button 
            onClick={handleNewArticle}
            data-testid="button-new-article"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Article
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{editingArticle ? "Edit Article" : "Create New Article"}</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter article title" 
                          {...field} 
                          data-testid="input-article-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="relationship">Relationship</SelectItem>
                            <SelectItem value="life">Life</SelectItem>
                            <SelectItem value="philosophy">Philosophy</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Draft
                              </div>
                            </SelectItem>
                            <SelectItem value="scheduled">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Scheduled
                              </div>
                            </SelectItem>
                            <SelectItem value="published">
                              <div className="flex items-center gap-2">
                                <Send className="w-4 h-4" />
                                Published
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {watchStatus === "scheduled" && (
                  <FormField
                    control={form.control}
                    name="scheduledPublishAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scheduled Publish Date & Time</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-scheduled-date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Excerpt</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief summary of the article (shown in cards)" 
                          className="resize-none min-h-[80px]"
                          {...field}
                          data-testid="input-article-excerpt"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Write your article content here. Use blank lines to separate paragraphs."
                          className="resize-none min-h-[300px]"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            form.setValue("readTime", estimateReadTime(e.target.value));
                          }}
                          data-testid="input-article-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="readTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Read Time (minutes)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min={1} 
                          max={60}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                          data-testid="input-read-time"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3">
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-save"
                  >
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    {editingArticle ? "Save Changes" : 
                      watchStatus === "published" ? "Publish" :
                      watchStatus === "scheduled" ? "Schedule" : "Save Draft"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleCancel}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList data-testid="tabs-article-status">
          <TabsTrigger value="all" data-testid="tab-all">
            All ({articles.length})
          </TabsTrigger>
          <TabsTrigger value="published" data-testid="tab-published">
            Published ({filterArticlesByStatus("published").length})
          </TabsTrigger>
          <TabsTrigger value="scheduled" data-testid="tab-scheduled">
            Scheduled ({filterArticlesByStatus("scheduled").length})
          </TabsTrigger>
          <TabsTrigger value="draft" data-testid="tab-drafts">
            Drafts ({filterArticlesByStatus("draft").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <ArticleList 
              articleList={articles} 
              emptyMessage="No articles yet. Create your first article above." 
            />
          )}
        </TabsContent>

        <TabsContent value="published">
          <ArticleList 
            articleList={filterArticlesByStatus("published")} 
            emptyMessage="No published articles." 
          />
        </TabsContent>

        <TabsContent value="scheduled">
          <ArticleList 
            articleList={filterArticlesByStatus("scheduled")} 
            emptyMessage="No scheduled articles." 
          />
        </TabsContent>

        <TabsContent value="draft">
          <ArticleList 
            articleList={filterArticlesByStatus("draft")} 
            emptyMessage="No draft articles." 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
