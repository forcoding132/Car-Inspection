import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateInspection } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ClipboardCheck, Car, User, Settings2, Save, AlertCircle, CreditCard, CheckCircle2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const TIERS = [
  {
    id: "basic" as const,
    label: "Basic Report",
    price: "$30",
    description: "Standard 25-point checklist with digital PDF",
    features: ["25-point inspection", "Digital report", "Same-day delivery"],
  },
  {
    id: "detailed" as const,
    label: "Detailed Report",
    price: "$65",
    description: "Full inspection with notes, photos annotation & recommendations",
    features: ["Everything in Basic", "Detailed item notes", "Recommendations letter", "Priority processing"],
  },
  {
    id: "premium" as const,
    label: "Premium Certified",
    price: "$100",
    description: "Certified inspection with inspector signature & full warranty assessment",
    features: ["Everything in Detailed", "Inspector certification", "Warranty assessment", "Hard copy mailed"],
  },
];

const checkItemSchema = z.object({
  status: z.enum(["pass", "fail", "needs_attention", "na"]),
  notes: z.string().optional().nullable()
});

const inspectionSchema = z.object({
  inspector_name: z.string().min(2, "Name is required"),
  inspector_company: z.string().optional().nullable(),
  inspector_license: z.string().optional().nullable(),
  
  vehicle_make: z.string().min(1, "Make is required"),
  vehicle_model: z.string().min(1, "Model is required"),
  vehicle_year: z.coerce.number().min(1900).max(new Date().getFullYear() + 1),
  vehicle_vin: z.string().optional().nullable(),
  vehicle_mileage: z.coerce.number().optional().nullable(),
  vehicle_color: z.string().optional().nullable(),
  vehicle_plate: z.string().optional().nullable(),
  
  owner_name: z.string().optional().nullable(),
  owner_phone: z.string().optional().nullable(),
  owner_email: z.string().email().optional().nullable().or(z.literal("")),
  
  overall_condition: z.enum(["excellent", "good", "fair", "poor", "fail"]),
  general_notes: z.string().optional().nullable(),
  recommendations: z.string().optional().nullable(),
  inspection_date: z.string().min(1, "Date is required"),
  report_tier: z.enum(["basic", "detailed", "premium"]),

  checks: z.object({
    engine_oil: checkItemSchema,
    coolant: checkItemSchema,
    transmission: checkItemSchema,
    battery: checkItemSchema,
    belts_hoses: checkItemSchema,
    front_brakes: checkItemSchema,
    rear_brakes: checkItemSchema,
    brake_fluid: checkItemSchema,
    steering: checkItemSchema,
    suspension: checkItemSchema,
    front_left_tyre: checkItemSchema,
    front_right_tyre: checkItemSchema,
    rear_left_tyre: checkItemSchema,
    rear_right_tyre: checkItemSchema,
    headlights: checkItemSchema,
    tail_lights: checkItemSchema,
    indicators: checkItemSchema,
    body_condition: checkItemSchema,
    windscreen: checkItemSchema,
    wipers: checkItemSchema,
    dashboard_warning_lights: checkItemSchema,
    ac_heating: checkItemSchema,
    seatbelts: checkItemSchema,
    exhaust: checkItemSchema,
    frame_chassis: checkItemSchema,
  })
});

type InspectionFormValues = z.infer<typeof inspectionSchema>;

const CHECK_CATEGORIES = {
  "Engine & Drivetrain": ["engine_oil", "coolant", "transmission", "battery", "belts_hoses"],
  "Brakes": ["front_brakes", "rear_brakes", "brake_fluid"],
  "Suspension & Steering": ["steering", "suspension"],
  "Tyres": ["front_left_tyre", "front_right_tyre", "rear_left_tyre", "rear_right_tyre"],
  "Lights": ["headlights", "tail_lights", "indicators"],
  "Exterior": ["body_condition", "windscreen", "wipers"],
  "Interior": ["dashboard_warning_lights", "ac_heating", "seatbelts"],
  "Underbody": ["exhaust", "frame_chassis"]
};

export function Inspect() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createInspection = useCreateInspection();

  const defaultCheckStatus = { status: "pass" as const, notes: "" };

  const form = useForm<InspectionFormValues>({
    resolver: zodResolver(inspectionSchema),
    defaultValues: {
      inspector_name: "",
      inspector_company: "",
      inspector_license: "",
      vehicle_make: "",
      vehicle_model: "",
      vehicle_year: new Date().getFullYear(),
      vehicle_vin: "",
      vehicle_mileage: 0,
      vehicle_color: "",
      vehicle_plate: "",
      owner_name: "",
      owner_phone: "",
      owner_email: "",
      overall_condition: "good",
      general_notes: "",
      recommendations: "",
      inspection_date: new Date().toISOString().split('T')[0],
      report_tier: "basic",
      checks: {
        engine_oil: defaultCheckStatus,
        coolant: defaultCheckStatus,
        transmission: defaultCheckStatus,
        battery: defaultCheckStatus,
        belts_hoses: defaultCheckStatus,
        front_brakes: defaultCheckStatus,
        rear_brakes: defaultCheckStatus,
        brake_fluid: defaultCheckStatus,
        steering: defaultCheckStatus,
        suspension: defaultCheckStatus,
        front_left_tyre: defaultCheckStatus,
        front_right_tyre: defaultCheckStatus,
        rear_left_tyre: defaultCheckStatus,
        rear_right_tyre: defaultCheckStatus,
        headlights: defaultCheckStatus,
        tail_lights: defaultCheckStatus,
        indicators: defaultCheckStatus,
        body_condition: defaultCheckStatus,
        windscreen: defaultCheckStatus,
        wipers: defaultCheckStatus,
        dashboard_warning_lights: defaultCheckStatus,
        ac_heating: defaultCheckStatus,
        seatbelts: defaultCheckStatus,
        exhaust: defaultCheckStatus,
        frame_chassis: defaultCheckStatus,
      }
    }
  });

  const onSubmit = (data: InspectionFormValues) => {
    createInspection.mutate({ data }, {
      onSuccess: (result) => {
        toast({
          title: "Inspection created",
          description: "Complete payment to unlock the full report.",
        });
        setLocation(`/pay/${result.id}`);
      },
      onError: (err) => {
        toast({
          title: "Failed to create inspection",
          description: (err as any).error || "An unexpected error occurred.",
          variant: "destructive"
        });
        console.error(err);
      }
    });
  };

  const formatKey = (key: string) => {
    return key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <ClipboardCheck className="w-8 h-8 text-primary" />
          New Inspection Report
        </h1>
        <p className="text-muted-foreground">Complete the 25-point vehicle inspection checklist.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

          {/* Report Tier Selector */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Choose Your Report</h2>
            </div>
            <FormField
              control={form.control}
              name="report_tier"
              render={({ field }) => (
                <FormItem>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {TIERS.map((tier) => {
                      const isSelected = field.value === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => field.onChange(tier.id)}
                          className={`text-left p-5 rounded-xl border-2 transition-all space-y-3 ${
                            isSelected
                              ? "border-primary bg-primary/5 shadow-md"
                              : "border-border hover:border-primary/40 bg-card"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-base">{tier.label}</span>
                            <span className={`text-xl font-bold ${isSelected ? "text-primary" : "text-muted-foreground"}`}>{tier.price}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{tier.description}</p>
                          <ul className="space-y-1">
                            {tier.features.map((f) => (
                              <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? "text-primary" : "text-muted-foreground/50"}`} />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Inspector Details */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" /> Inspector Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="inspector_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="inspector_company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company</FormLabel>
                        <FormControl>
                          <Input placeholder="AutoPro Services" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="inspector_license"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License / ID</FormLabel>
                        <FormControl>
                          <Input placeholder="TEC-1234" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="inspection_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Vehicle Details */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Car className="w-5 h-5 text-primary" /> Vehicle Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="vehicle_make"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Make *</FormLabel>
                        <FormControl>
                          <Input placeholder="Toyota" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vehicle_model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model *</FormLabel>
                        <FormControl>
                          <Input placeholder="Camry" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="vehicle_year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Year *</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vehicle_mileage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mileage</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="50000" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="vehicle_vin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>VIN</FormLabel>
                      <FormControl>
                        <Input placeholder="1HGCM82633A..." className="font-mono" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="vehicle_plate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Plate</FormLabel>
                        <FormControl>
                          <Input placeholder="ABC-1234" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vehicle_color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Color</FormLabel>
                        <FormControl>
                          <Input placeholder="Silver" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator className="my-8" />

          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">25-Point Checklist</h2>
            <p className="text-muted-foreground text-sm">Assess each component carefully. Add notes for any items failing or needing attention.</p>
          </div>

          <div className="space-y-6">
            {Object.entries(CHECK_CATEGORIES).map(([category, keys]) => (
              <Card key={category} className="overflow-hidden">
                <CardHeader className="bg-muted/30 py-4">
                  <CardTitle className="text-base uppercase tracking-wider">{category}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {keys.map((key) => (
                      <div key={key} className="p-4 sm:p-6 flex flex-col md:flex-row md:items-start gap-4">
                        <div className="md:w-1/3 flex-shrink-0">
                          <p className="text-base font-medium leading-none">{formatKey(key)}</p>
                        </div>
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <FormField
                            control={form.control}
                            name={`checks.${key as keyof InspectionFormValues['checks']}.status`}
                            render={({ field }) => (
                              <FormItem className="sm:col-span-1">
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className={
                                      field.value === 'pass' ? 'border-emerald-500/50 focus:ring-emerald-500 bg-emerald-500/5' :
                                      field.value === 'fail' ? 'border-destructive/50 focus:ring-destructive bg-destructive/5' :
                                      field.value === 'needs_attention' ? 'border-amber-500/50 focus:ring-amber-500 bg-amber-500/5' : ''
                                    }>
                                      <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="pass" className="text-emerald-600 font-medium">Pass</SelectItem>
                                    <SelectItem value="fail" className="text-destructive font-medium">Fail</SelectItem>
                                    <SelectItem value="needs_attention" className="text-amber-600 font-medium">Attention</SelectItem>
                                    <SelectItem value="na" className="text-muted-foreground">N/A</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`checks.${key as keyof InspectionFormValues['checks']}.notes`}
                            render={({ field }) => (
                              <FormItem className="sm:col-span-2">
                                <FormControl>
                                  <Input placeholder="Add notes (optional)..." {...field} value={field.value || ''} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Separator className="my-8" />

          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">Final Assessment</h2>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <FormField
                control={form.control}
                name="overall_condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base">Overall Vehicle Condition *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 text-lg">
                          <SelectValue placeholder="Select condition" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent - Like new, no issues</SelectItem>
                        <SelectItem value="good">Good - Minor wear, passing all safety checks</SelectItem>
                        <SelectItem value="fair">Fair - Needs some attention soon</SelectItem>
                        <SelectItem value="poor">Poor - Requires immediate repairs</SelectItem>
                        <SelectItem value="fail">Fail - Unsafe to drive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="general_notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>General Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Overall impressions, smells, sounds, or things not covered in the checklist..." 
                        className="min-h-[100px]"
                        {...field} 
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="recommendations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recommendations for Customer</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Next steps, required services, or part replacements..." 
                        className="min-h-[100px]"
                        {...field} 
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {Object.keys(form.formState.errors).length > 0 && (
            <div className="p-4 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Please fix the errors in the form before submitting.</span>
            </div>
          )}

          <div className="flex justify-end pt-4 pb-20">
            <Button 
              type="submit" 
              size="lg" 
              className="w-full sm:w-auto px-8 gap-2 text-lg h-14"
              disabled={createInspection.isPending}
            >
              <Save className="w-5 h-5" />
              {createInspection.isPending ? "Saving Report..." : "Submit Inspection Report"}
            </Button>
          </div>

        </form>
      </Form>
    </div>
  );
}
