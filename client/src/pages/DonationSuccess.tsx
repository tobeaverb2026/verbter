import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Home } from "lucide-react";

export default function DonationSuccess() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-16">
      <Card className="max-w-md mx-auto text-center">
        <CardContent className="pt-8 space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <Heart className="w-8 h-8 text-emerald-600 dark:text-emerald-400 fill-current" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold" data-testid="text-thank-you">
              Thank you!
            </h1>
            <p className="text-muted-foreground">
              Your support means the world. Your contribution helps keep this space alive and inspires more thoughtful content.
            </p>
          </div>

          <Link href="/">
            <Button className="w-full" data-testid="button-return-home">
              <Home className="w-4 h-4 mr-2" />
              Return to Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
