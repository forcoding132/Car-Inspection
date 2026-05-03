import { useRoute, Link } from "wouter";
import { useGetInspection, getGetInspectionQueryKey, Inspection } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { ArrowLeft, Printer, Car, User, ClipboardCheck, ShieldCheck, Settings2, Info } from "lucide-react";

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

export function ReportDetail() {
  const [, params] = useRoute("/reports/:id");
  const id = params?.id ? Number(params.id) : 0;

  const { data: inspection, isLoading, error } = useGetInspection(id, {
    query: { enabled: !!id, queryKey: getGetInspectionQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8 animate-pulse">
        <div className="h-8 bg-muted rounded w-32" />
        <div className="h-[200px] bg-muted rounded-xl" />
        <div className="h-[400px] bg-muted rounded-xl" />
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <div className="p-6 md:p-10 max-w-4xl mx-auto text-center space-y-4">
        <h2 className="text-2xl font-bold">Report not found</h2>
        <p className="text-muted-foreground">The inspection report you requested does not exist or an error occurred.</p>
        <Link href="/reports">
          <Button variant="outline">Back to Reports</Button>
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pass":
        return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 min-w-20 justify-center">Pass</Badge>;
      case "fail":
        return <Badge variant="destructive" className="min-w-20 justify-center">Fail</Badge>;
      case "needs_attention":
        return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20 min-w-20 justify-center">Attention</Badge>;
      case "na":
        return <Badge variant="secondary" className="min-w-20 justify-center text-muted-foreground">N/A</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getOverallConditionBadge = (condition: string) => {
    switch (condition) {
      case "excellent":
        return <Badge className="bg-emerald-500 hover:bg-emerald-600 px-4 py-1 text-sm font-semibold">Excellent Condition</Badge>;
      case "good":
        return <Badge className="bg-blue-500 hover:bg-blue-600 px-4 py-1 text-sm font-semibold">Good Condition</Badge>;
      case "fair":
        return <Badge className="bg-amber-500 hover:bg-amber-600 px-4 py-1 text-sm font-semibold">Fair Condition</Badge>;
      case "poor":
        return <Badge variant="destructive" className="px-4 py-1 text-sm font-semibold">Poor Condition</Badge>;
      case "fail":
        return <Badge variant="destructive" className="px-4 py-1 text-sm font-semibold bg-red-700">Failed Inspection</Badge>;
      default:
        return <Badge variant="outline" className="px-4 py-1 text-sm font-semibold capitalize">{condition}</Badge>;
    }
  };

  const formatKey = (key: string) => {
    return key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex justify-between items-center print:hidden">
        <Link href="/reports">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Reports
          </Button>
        </Link>
        <Button onClick={handlePrint} variant="outline" className="gap-2">
          <Printer className="w-4 h-4" /> Print Report
        </Button>
      </div>

      <div className="bg-card border-2 border-border rounded-xl overflow-hidden shadow-sm printable-report">
        
        {/* Header Header */}
        <div className="bg-sidebar text-sidebar-foreground p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:bg-gray-100 print:text-black print:border-b-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary print:text-gray-800">
              <ShieldCheck className="w-6 h-6" />
              <span className="font-bold text-xl tracking-tight">ProInspect</span>
            </div>
            <h1 className="text-3xl font-bold mt-2">Vehicle Inspection Report</h1>
            <p className="text-sidebar-foreground/70 print:text-gray-600 flex items-center gap-2">
              ID: INS-{String(inspection.id).padStart(5, '0')} • {format(new Date(inspection.inspection_date), "MMMM d, yyyy")}
            </p>
          </div>
          <div className="text-right">
            {getOverallConditionBadge(inspection.overall_condition)}
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-border bg-muted/10 print:bg-white">
          
          {/* Vehicle Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2 border-b pb-2">
              <Car className="w-5 h-5 text-primary" /> Vehicle Details
            </h3>
            <div className="grid grid-cols-2 gap-y-3 text-sm">
              <div className="text-muted-foreground">Make / Model</div>
              <div className="font-medium text-right">{inspection.vehicle_year} {inspection.vehicle_make} {inspection.vehicle_model}</div>
              
              <div className="text-muted-foreground">VIN</div>
              <div className="font-mono text-xs text-right break-all">{inspection.vehicle_vin || "N/A"}</div>
              
              <div className="text-muted-foreground">License Plate</div>
              <div className="font-medium text-right">{inspection.vehicle_plate || "N/A"}</div>
              
              <div className="text-muted-foreground">Mileage</div>
              <div className="font-medium text-right">{inspection.vehicle_mileage ? `${inspection.vehicle_mileage.toLocaleString()} miles` : "N/A"}</div>
              
              <div className="text-muted-foreground">Color</div>
              <div className="font-medium text-right">{inspection.vehicle_color || "N/A"}</div>
            </div>
          </div>

          {/* Inspector & Owner */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2 border-b pb-2">
              <User className="w-5 h-5 text-primary" /> Personnel & Ownership
            </h3>
            <div className="grid grid-cols-2 gap-y-3 text-sm">
              <div className="text-muted-foreground">Inspector</div>
              <div className="font-medium text-right">{inspection.inspector_name}</div>
              
              <div className="text-muted-foreground">Company</div>
              <div className="font-medium text-right">{inspection.inspector_company || "N/A"}</div>
              
              {inspection.owner_name && (
                <>
                  <div className="text-muted-foreground">Owner Name</div>
                  <div className="font-medium text-right">{inspection.owner_name}</div>
                </>
              )}
              
              {inspection.owner_phone && (
                <>
                  <div className="text-muted-foreground">Owner Phone</div>
                  <div className="font-medium text-right">{inspection.owner_phone}</div>
                </>
              )}
            </div>
          </div>

        </div>

        {/* The Checklist */}
        <div className="p-8 space-y-8">
          <h3 className="font-semibold text-xl flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-primary" /> Detailed Inspection Results
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
            {Object.entries(CHECK_CATEGORIES).map(([category, keys]) => {
              const hasItems = keys.some(k => inspection.checks[k as keyof typeof inspection.checks]);
              if (!hasItems) return null;

              return (
                <div key={category} className="space-y-3 break-inside-avoid">
                  <h4 className="font-medium text-muted-foreground uppercase text-xs tracking-wider border-b pb-2">{category}</h4>
                  <div className="space-y-3">
                    {keys.map((key) => {
                      const checkItem = inspection.checks[key as keyof typeof inspection.checks];
                      if (!checkItem) return null;

                      return (
                        <div key={key} className="flex flex-col gap-1.5 p-2 -mx-2 rounded hover:bg-muted/50 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">{formatKey(key)}</span>
                            {getStatusBadge(checkItem.status)}
                          </div>
                          {checkItem.notes && (
                            <div className="text-xs text-muted-foreground flex gap-1.5 items-start bg-background p-2 rounded border border-border/50">
                              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
                              <span>{checkItem.notes}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notes & Recommendations */}
        {(inspection.general_notes || inspection.recommendations) && (
          <div className="p-8 border-t border-border bg-muted/10 print:bg-white space-y-6">
            <h3 className="font-semibold text-xl flex items-center gap-2">
              <Settings2 className="w-6 h-6 text-primary" /> Inspector Notes
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {inspection.general_notes && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">General Comments</h4>
                  <p className="text-sm leading-relaxed p-4 bg-background border rounded-lg shadow-sm whitespace-pre-wrap">
                    {inspection.general_notes}
                  </p>
                </div>
              )}
              
              {inspection.recommendations && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Recommendations</h4>
                  <p className="text-sm leading-relaxed p-4 bg-background border rounded-lg shadow-sm whitespace-pre-wrap">
                    {inspection.recommendations}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="p-8 border-t border-border bg-muted/30 text-center text-xs text-muted-foreground print:bg-white print:border-none">
          This document is a certified inspection report generated by ProInspect. 
          The information contained reflects the condition of the vehicle at the time of inspection.
        </div>
      </div>
      
      {/* Print styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-report, .printable-report * {
            visibility: visible;
          }
          .printable-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}} />
    </div>
  );
}
