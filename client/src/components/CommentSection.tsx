import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Heart, MessageCircle, Send, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { getVisitorId } from "@/lib/visitorId";
import type { CommentWithReplies } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface CommentSectionProps {
  articleId: string;
}

interface CommentFormData {
  authorName: string;
  content: string;
}

function CommentForm({ 
  articleId, 
  parentId, 
  onSuccess, 
  placeholder = "Share your thoughts...",
  compact = false 
}: { 
  articleId: string;
  parentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
  compact?: boolean;
}) {
  const [formData, setFormData] = useState<CommentFormData>({ authorName: "", content: "" });
  const { toast } = useToast();

  const createCommentMutation = useMutation({
    mutationFn: async (data: { articleId: string; parentId?: string; authorName: string; content: string }) => {
      const res = await apiRequest("POST", "/api/comments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles", articleId, "comments"] });
      setFormData({ authorName: "", content: "" });
      onSuccess?.();
      toast({ title: "Comment posted", description: "Your comment has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to post comment.", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.authorName.trim() || !formData.content.trim()) return;
    
    createCommentMutation.mutate({
      articleId,
      parentId,
      authorName: formData.authorName.trim(),
      content: formData.content.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Input
        placeholder="Your name"
        value={formData.authorName}
        onChange={(e) => setFormData(prev => ({ ...prev, authorName: e.target.value }))}
        className={compact ? "text-sm" : ""}
        data-testid="input-comment-name"
      />
      <Textarea
        placeholder={placeholder}
        value={formData.content}
        onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
        className={`resize-none ${compact ? "min-h-[60px] text-sm" : "min-h-[100px]"}`}
        data-testid="input-comment-content"
      />
      <Button 
        type="submit" 
        disabled={createCommentMutation.isPending || !formData.authorName.trim() || !formData.content.trim()}
        size={compact ? "sm" : "default"}
        data-testid="button-submit-comment"
      >
        {createCommentMutation.isPending ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Send className="w-4 h-4 mr-2" />
        )}
        Post
      </Button>
    </form>
  );
}

function Comment({ comment, articleId, depth = 0 }: { comment: CommentWithReplies; articleId: string; depth?: number }) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const visitorId = getVisitorId();

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/comments/${comment.id}/like`, { visitorId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles", articleId, "comments"] });
    },
  });

  return (
    <div className={`${depth > 0 ? "ml-8 border-l-2 border-border pl-4" : ""}`}>
      <Card className="p-4 bg-muted/30" data-testid={`card-comment-${comment.id}`}>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">
            {comment.authorName.charAt(0).toUpperCase()}
          </div>
          <span className="font-medium text-sm" data-testid={`text-comment-author-${comment.id}`}>
            {comment.authorName}
          </span>
          <span className="text-xs text-muted-foreground">
            {format(new Date(comment.createdAt), "MMM d, yyyy 'at' h:mm a")}
          </span>
        </div>
        <p className="text-sm leading-relaxed mb-3" data-testid={`text-comment-content-${comment.id}`}>
          {comment.content}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => likeMutation.mutate()}
            disabled={likeMutation.isPending}
            className="text-muted-foreground"
            data-testid={`button-like-comment-${comment.id}`}
          >
            <Heart className={`w-4 h-4 mr-1 ${comment.likesCount > 0 ? "fill-current text-rose-500" : ""}`} />
            {comment.likesCount}
          </Button>
          {depth < 2 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-muted-foreground"
              data-testid={`button-reply-${comment.id}`}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              Reply
            </Button>
          )}
        </div>
      </Card>

      {showReplyForm && (
        <div className="mt-3 ml-4">
          <CommentForm
            articleId={articleId}
            parentId={comment.id}
            onSuccess={() => setShowReplyForm(false)}
            placeholder="Write a reply..."
            compact
          />
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-3 space-y-3">
          {comment.replies.map((reply) => (
            <Comment key={reply.id} comment={reply} articleId={articleId} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentSection({ articleId }: CommentSectionProps) {
  const { data: comments = [], isLoading } = useQuery<CommentWithReplies[]>({
    queryKey: ["/api/articles", articleId, "comments"],
  });

  return (
    <section className="space-y-6" data-testid="section-comments">
      <h3 className="text-xl font-semibold">
        Comments {comments.length > 0 && `(${comments.length})`}
      </h3>
      
      <CommentForm articleId={articleId} />
      
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-4">
          {comments.map((comment) => (
            <Comment key={comment.id} comment={comment} articleId={articleId} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8" data-testid="text-no-comments">
          No comments yet. Be the first to share your thoughts.
        </p>
      )}
    </section>
  );
}
