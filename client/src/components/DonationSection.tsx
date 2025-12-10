import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Coffee, Loader2, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DonationSectionProps {
  articleId: string;
}

const presetAmounts = [
  { label: "$3", value: 300 },
  { label: "$5", value: 500 },
  { label: "$10", value: 1000 },
];

export function DonationSection({ articleId }: DonationSectionProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [message, setMessage] = useState("");
  const { toast } = useToast();

  const amount = selectedAmount || (customAmount ? Math.round(parseFloat(customAmount) * 100) : 0);

  const donateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/donate", {
        amount,
        articleId,
        donorName: donorName.trim() || undefined,
        message: message.trim() || undefined,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to process donation. Please try again.", 
        variant: "destructive" 
      });
    },
  });

  const handlePresetClick = (value: number) => {
    setSelectedAmount(value);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    setSelectedAmount(null);
  };

  return (
    <Card 
      className="max-w-md mx-auto border-primary/20 bg-gradient-to-br from-amber-50/50 to-emerald-50/30 dark:from-amber-950/20 dark:to-emerald-950/10"
      data-testid="section-donation"
    >
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Coffee className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-lg font-semibold">Buy me a coffee</CardTitle>
        <p className="text-sm text-muted-foreground">
          Enjoy this article? Support the journey with a small contribution.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap justify-center gap-2">
          {presetAmounts.map(({ label, value }) => (
            <Button
              key={value}
              variant={selectedAmount === value ? "default" : "outline"}
              size="sm"
              onClick={() => handlePresetClick(value)}
              className="rounded-full min-w-[60px]"
              data-testid={`button-amount-${value}`}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
          <Input
            type="number"
            placeholder="Custom amount"
            value={customAmount}
            onChange={handleCustomAmountChange}
            className="pl-7"
            min="1"
            step="0.01"
            data-testid="input-custom-amount"
          />
        </div>

        <Input
          placeholder="Your name (optional)"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          data-testid="input-donor-name"
        />

        <Textarea
          placeholder="Leave a message (optional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="resize-none min-h-[60px]"
          data-testid="input-donation-message"
        />

        <Button
          onClick={() => donateMutation.mutate()}
          disabled={donateMutation.isPending || amount < 100}
          className="w-full"
          data-testid="button-donate"
        >
          {donateMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Heart className="w-4 h-4 mr-2" />
          )}
          {amount >= 100 ? `Donate $${(amount / 100).toFixed(2)}` : "Select an amount"}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Secure payment powered by Stripe
        </p>
      </CardContent>
    </Card>
  );
}
