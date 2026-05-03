import { Link } from "wouter";
import { ClipboardCheck, FileText, ShieldCheck, Car, CheckCircle, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function Home() {
  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute inset-0 pointer-events-none opacity-5">
          <ShieldCheck className="absolute -right-20 -top-20 w-96 h-96" />
        </div>
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-24 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold tracking-tight">ProInspect</span>
          </div>

          <Badge variant="outline" className="mb-4 bg-primary/10 text-primary border-primary/20">
            Professional Vehicle Inspection Platform
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Know exactly what <br className="hidden md:block" />
            <span className="text-primary">you're buying</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
            Get a comprehensive 25-point vehicle inspection report. Submit your vehicle details, choose your report tier, and receive a professional certified inspection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2 w-full sm:w-auto text-base h-12 px-8">
                <CheckCircle className="w-5 h-5" />
                Get Started Free
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto text-base h-12 px-8">
                Sign In
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section className="max-w-5xl mx-auto px-6 py-16 space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold tracking-tight">Choose Your Report</h2>
          <p className="text-muted-foreground text-lg">Three levels of detail to match your needs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 hover:border-slate-400 transition-colors">
            <CardHeader>
              <Badge className="w-fit mb-2 bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100">Basic</Badge>
              <CardTitle className="text-2xl font-bold">$30</CardTitle>
              <p className="text-muted-foreground text-sm">Core vehicle safety check</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> 25-point inspection checklist</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Overall condition rating</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Digital report</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-primary shadow-md relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
            </div>
            <CardHeader>
              <Badge className="w-fit mb-2 bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">Detailed</Badge>
              <CardTitle className="text-2xl font-bold">$65</CardTitle>
              <p className="text-muted-foreground text-sm">In-depth analysis with notes</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Everything in Basic</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Per-item condition notes</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Recommendations list</p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-amber-400 transition-colors">
            <CardHeader>
              <Badge className="w-fit mb-2 bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">Premium</Badge>
              <CardTitle className="text-2xl font-bold">$100</CardTitle>
              <p className="text-muted-foreground text-sm">Certified professional report</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Everything in Detailed</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Inspector certification</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> Priority processing</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/30 border-t border-border">
        <div className="max-w-5xl mx-auto px-6 py-16 space-y-10">
          <h2 className="text-3xl font-bold tracking-tight text-center">Why ProInspect?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center gap-3 p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Car className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">25-Point Inspection</h3>
              <p className="text-muted-foreground text-sm">Comprehensive coverage from engine to underbody, tyres, lights, and more.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-3 p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Your Own Dashboard</h3>
              <p className="text-muted-foreground text-sm">All your inspection history in one place. Access reports anytime.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-3 p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Professional Reports</h3>
              <p className="text-muted-foreground text-sm">Color-coded, printable reports trusted by buyers and sellers nationwide.</p>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2 px-10 h-12 text-base">
                Create Your Account
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ClipboardCheck className="w-4 h-4" />
            <span className="text-sm font-medium">ProInspect</span>
          </div>
          <p className="text-xs text-muted-foreground">Professional vehicle inspection reports.</p>
        </div>
      </footer>
    </div>
  );
}
