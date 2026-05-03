import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetInspection, getGetInspectionQueryKey, usePayInspection } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, MapPin, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";

const TIER_INFO = {
  basic: { label: "Basic Report", price: "$30.00", color: "bg-slate-100 text-slate-700" },
  detailed: { label: "Detailed Report", price: "$65.00", color: "bg-blue-100 text-blue-700" },
  premium: { label: "Premium Certified Report", price: "$100.00", color: "bg-amber-100 text-amber-700" },
};

const paySchema = z.object({
  card_name: z.string().min(2, "Cardholder name is required"),
  card_number: z.string().min(13, "Card number must be at least 13 digits").max(19, "Card number too long").regex(/^[\d\s]+$/, "Card number must contain only digits"),
  card_expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Expiry must be MM/YY"),
  card_cvv: z.string().min(3, "CVV must be 3-4 digits").max(4, "CVV must be 3-4 digits").regex(/^\d+$/, "CVV must be digits only"),
  billing_name: z.string().min(2, "Name is required"),
  billing_address: z.string().min(3, "Address is required"),
  billing_city: z.string().min(2, "City is required"),
  billing_state: z.string().min(2, "State is required"),
  billing_zip: z.string().min(3, "ZIP/Postcode is required"),
  billing_country: z.string().min(2, "Country is required"),
});

type PayFormValues = z.infer<typeof paySchema>;

export function Pay() {
  const { id } = useParams<{ id: string }>();
  const inspectionId = Number(id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: inspection, isLoading } = useGetInspection(inspectionId, {
    query: { enabled: !!inspectionId, queryKey: getGetInspectionQueryKey(inspectionId) },
  });

  const payMutation = usePayInspection();

  const form = useForm<PayFormValues>({
    resolver: zodResolver(paySchema),
    defaultValues: { card_name: "", card_number: "", card_expiry: "", card_cvv: "", billing_name: "", billing_address: "", billing_city: "", billing_state: "", billing_zip: "", billing_country: "" },
  });

  const formatCardNumber = (value: string) => value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim().slice(0, 19);
  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length >= 2) return digits.slice(0, 2) + "/" + digits.slice(2, 4);
    return digits;
  };

  const onSubmit = (data: PayFormValues) => {
    payMutation.mutate({ id: inspectionId, data }, {
      onSuccess: () => {
        toast({ title: "Payment successful", description: "Your inspection report is now available." });
        setLocation(`/reports/${inspectionId}`);
      },
      onError: () => {
        toast({ title: "Payment failed", description: "Please check your card details and try again.", variant: "destructive" });
      },
    });
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!inspection) return <div className="p-10 text-center"><p className="text-muted-foreground">Inspection not found.</p></div>;
  if (inspection.payment_status === "paid") { setLocation(`/reports/${inspectionId}`); return null; }

  const tier = inspection.report_tier as keyof typeof TIER_INFO;
  const tierInfo = TIER_INFO[tier] ?? TIER_INFO.basic;

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3"><CreditCard className="w-8 h-8 text-primary" /> Complete Payment</h1>
        <p className="text-muted-foreground">Secure your inspection report by completing payment below.</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Report for</p>
              <p className="text-xl font-bold">{inspection.vehicle_year} {inspection.vehicle_make} {inspection.vehicle_model}</p>
              <p className="text-sm text-muted-foreground mt-1">{inspection.vehicle_plate && `Plate: ${inspection.vehicle_plate} · `}Inspection #{inspection.id}</p>
            </div>
            <div className="text-right">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-2 ${tierInfo.color}`}>{tierInfo.label}</span>
              <p className="text-3xl font-bold text-primary">{tierInfo.price}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Card Details</CardTitle>
              <CardDescription>All card data is stored securely.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="card_name" render={({ field }) => (<FormItem><FormLabel>Cardholder Name</FormLabel><FormControl><Input placeholder="John Smith" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="card_number" render={({ field }) => (<FormItem><FormLabel>Card Number</FormLabel><FormControl><Input placeholder="4242 4242 4242 4242" className="font-mono tracking-widest" maxLength={19} {...field} onChange={(e) => field.onChange(formatCardNumber(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="card_expiry" render={({ field }) => (<FormItem><FormLabel>Expiry Date</FormLabel><FormControl><Input placeholder="MM/YY" maxLength={5} {...field} onChange={(e) => field.onChange(formatExpiry(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="card_cvv" render={({ field }) => (<FormItem><FormLabel>CVV</FormLabel><FormControl><Input placeholder="123" maxLength={4} type="password" {...field} onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Billing Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="billing_name" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Smith" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="billing_address" render={({ field }) => (<FormItem><FormLabel>Street Address</FormLabel><FormControl><Input placeholder="123 Main Street, Apt 4B" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="billing_city" render={({ field }) => (<FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="Los Angeles" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="billing_state" render={({ field }) => (<FormItem><FormLabel>State / Province</FormLabel><FormControl><Input placeholder="CA" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="billing_zip" render={({ field }) => (<FormItem><FormLabel>ZIP / Postcode</FormLabel><FormControl><Input placeholder="90001" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="billing_country" render={({ field }) => (<FormItem><FormLabel>Country</FormLabel><FormControl><Input placeholder="United States" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="w-4 h-4 text-green-600" /> Your payment information is stored securely.</div>
          <div className="flex justify-end pb-10">
            <Button type="submit" size="lg" className="w-full sm:w-auto px-10 gap-2 text-base h-12" disabled={payMutation.isPending}>
              {payMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><CheckCircle2 className="w-4 h-4" /> Pay {tierInfo.price}</>}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
