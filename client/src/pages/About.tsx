import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Feather, BookOpen } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-3xl mx-auto py-12">
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-8" data-testid="button-back-home">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Articles
        </Button>
      </Link>

      <div className="space-y-12">
        <section className="text-center space-y-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10">
            <Feather className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-bold" data-testid="text-about-title">
              to be a verb
            </h1>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto">
              A contemplative space for exploring the depths of relationship, life, and philosophy.
            </p>
          </div>
        </section>

        <Card>
          <CardContent className="pt-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold" data-testid="text-about-author">
                About the Author
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Welcome to my quiet corner of the internet. Here, I write about the things that move me 
                the connections we form with others, the questions that keep us awake at night, 
                and the philosophical musings that help us make sense of this beautiful, chaotic existence.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                I believe that writing is not just a noun, but a verb, an active process of discovery. 
                Each article is a journey, an exploration of ideas that I hope will resonate with your 
                own experiences and perhaps offer a new perspective on the familiar.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30">
                <Heart className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              </div>
              <h3 className="font-semibold">Relationship</h3>
              <p className="text-sm text-muted-foreground">
                Exploring the intricate dance of human connection, love, and the bonds that shape us.
              </p>
            </div>
          </Card>

          <Card className="text-center p-6">
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="font-semibold">Life</h3>
              <p className="text-sm text-muted-foreground">
                Reflections on the everyday moments and profound experiences that define our journey.
              </p>
            </div>
          </Card>

          <Card className="text-center p-6">
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30">
                <Feather className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="font-semibold">Philosophy</h3>
              <p className="text-sm text-muted-foreground">
                Contemplating the deeper questions of existence, meaning, and the nature of reality.
              </p>
            </div>
          </Card>
        </div>

        <Card>
          <CardContent className="pt-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">The Philosophy Behind the Name</h2>
              <p className="text-muted-foreground leading-relaxed">
                "To be a verb" reflects my belief that life is not a static state but a continuous 
                action. We are not simply beings; we are doing, becoming, transforming with each 
                passing moment. This blog is my way of embracing that motion, of turning thoughts 
                into words and words into meaning.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Thank you for being here. I hope my words find you well, and perhaps, in some small way, 
                add to the conversation you are having with yourself and the world.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center pt-4">
          <Link href="/">
            <Button data-testid="button-explore-articles">
              Explore Articles
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
