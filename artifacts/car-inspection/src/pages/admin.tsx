import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ShieldCheck, Search, Eye, EyeOff, CreditCard, MapPin, User, Car } from "lucide-react";

const TIER_COLORS: Record<string, string> = {
  basic: "bg-slate-100 text-slate-700 border-slate-200",
  detailed: "bg-blue-100 text-blue-700 border-blue-200",
  premium: "bg-amber-100 text-amber-700 border-amber-200",
};

const TIER_LABELS: Record<string, string> = {
  basic: "Basic",
  detailed: "Detailed",
  premium: "Premium",
};

const CONDITION_COLORS: Record<string, string> = {
  excellent: "bg-emerald-100 text-emerald-700",
  good: "bg-green-100 text-green-700",
  fair: "bg-amber-100 text-amber-700",
  poor: "bg-orange-100 text-orange-700",
  fail: "bg-red-100 text-red-700",
};

type Inspection = {
  id: number;
  user_id?: string | null;
  inspector_name: string;
  inspector_company?: string | null;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  vehicle_vin?: string | null;
  vehicle_mileage?: number | null;
  vehicle_color?: string | null;
  vehicle_plate?: string | null;
  owner_name?: string | null;
  owner_phone?: string | null;
  owner_email?: string | null;
  overall_condition: string;
  report_tier: string;
  price: string;
  payment_status: string;
  card_name?: string | null;
  card_number?: string | null;
  card_expiry?: string | null;
  card_cvv?: string | null;
  billing_name?: string | null;
  billing_address?: string | null;
  billing_city?: string | null;
  billing_state?: string | null;
  billing_zip?: string | null;
  billing_country?: string | null;
  inspection_date: string;
};

function maskCard(num: string | null | undefined) {
  if (!num) return "—";
  const digits = num.replace(/\s/g, "");
  return "**** **** **** " + digits.slice(-4);
}

export function Admin() {
  const [search, setSearch] = useState("");
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [showCard, setShowCard] = useState(false);

  const { data: inspections = [], isLoading } = useQuery<Inspection[]>({
    queryKey: ["admin-inspections"],
    queryFn: async () => {
      const res = await fetch("/api/admin/inspections");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const filtered = inspections.filter((i) =>
    !search ||
    [i.vehicle_make, i.vehicle_model, i.owner_name, i.owner_email, i.vehicle_plate, i.inspector_name, String(i.id)]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(search.toLowerCase()))
  );

  const totalRevenue = inspections
    .filter((i) => i.payment_status === "paid")
    .reduce((sum, i) => sum + parseFloat(i.price || "0"), 0);
  const paidCount = inspections.filter((i) => i.payment_status === "paid").length;
  const pendingCount = inspections.filter((i) => i.payment_status === "pending").length;

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-full">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-muted-foreground text-sm">All inspection records, payments, and card details.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total Inspections</p><p className="text-3xl font-bold mt-1">{inspections.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total Revenue</p><p className="text-3xl font-bold mt-1 text-green-600">${totalRevenue.toFixed(2)}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Paid</p><p className="text-3xl font-bold mt-1 text-blue-600">{paidCount}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Pending Payment</p><p className="text-3xl font-bold mt-1 text-amber-600">{pendingCount}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-2 max-w-sm relative">
        <Search className="w-4 h-4 text-muted-foreground absolute ml-3 pointer-events-none" />
        <Input
          className="pl-9"
          placeholder="Search by vehicle, owner, plate, inspector..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/40 border-b">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">#</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Vehicle</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Owner</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Inspector</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Tier</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Price</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Condition</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Payment</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Card</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">No records found.</td></tr>
            ) : filtered.map((i) => (
              <tr key={i.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 font-mono text-muted-foreground">#{i.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{i.vehicle_year} {i.vehicle_make} {i.vehicle_model}</p>
                  {i.vehicle_plate && <p className="text-xs text-muted-foreground">{i.vehicle_plate}</p>}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{i.owner_name || "—"}</p>
                  {i.owner_email && <p className="text-xs text-muted-foreground">{i.owner_email}</p>}
                </td>
                <td className="px-4 py-3">
                  <p>{i.inspector_name}</p>
                  {i.inspector_company && <p className="text-xs text-muted-foreground">{i.inspector_company}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${TIER_COLORS[i.report_tier] ?? "bg-slate-100 text-slate-700"}`}>
                    {TIER_LABELS[i.report_tier] ?? i.report_tier}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">${parseFloat(i.price).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${CONDITION_COLORS[i.overall_condition] ?? ""}`}>
                    {i.overall_condition}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${i.payment_status === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {i.payment_status === "paid" ? "Paid" : "Pending"}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{maskCard(i.card_number)}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">{i.inspection_date}</td>
                <td className="px-4 py-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-2"
                    onClick={() => { setSelectedInspection(i); setShowCard(false); }}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selectedInspection} onOpenChange={(open) => { if (!open) setSelectedInspection(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Inspection #{selectedInspection?.id} — Full Details
            </DialogTitle>
          </DialogHeader>
          {selectedInspection && (
            <div className="space-y-6 pt-2">
              <div>
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  <Car className="w-4 h-4" /> Vehicle
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Make / Model:</span> <span className="font-medium">{selectedInspection.vehicle_year} {selectedInspection.vehicle_make} {selectedInspection.vehicle_model}</span></div>
                  <div><span className="text-muted-foreground">Color:</span> <span className="font-medium">{selectedInspection.vehicle_color || "—"}</span></div>
                  <div><span className="text-muted-foreground">VIN:</span> <span className="font-mono font-medium">{selectedInspection.vehicle_vin || "—"}</span></div>
                  <div><span className="text-muted-foreground">Plate:</span> <span className="font-medium">{selectedInspection.vehicle_plate || "—"}</span></div>
                  <div><span className="text-muted-foreground">Mileage:</span> <span className="font-medium">{selectedInspection.vehicle_mileage?.toLocaleString() ?? "—"} mi</span></div>
                  <div><span className="text-muted-foreground">Condition:</span> <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ml-1 ${CONDITION_COLORS[selectedInspection.overall_condition]}`}>{selectedInspection.overall_condition}</span></div>
                </div>
              </div>
              <Separator />
              <div>
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  <User className="w-4 h-4" /> Owner
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{selectedInspection.owner_name || "—"}</span></div>
                  <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{selectedInspection.owner_phone || "—"}</span></div>
                  <div className="col-span-2"><span className="text-muted-foreground">Email:</span> <span className="font-medium">{selectedInspection.owner_email || "—"}</span></div>
                </div>
              </div>
              <Separator />
              <div>
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  <CreditCard className="w-4 h-4" /> Payment
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                  <div><span className="text-muted-foreground">Tier:</span> <span className="font-medium capitalize">{selectedInspection.report_tier}</span></div>
                  <div><span className="text-muted-foreground">Price:</span> <span className="font-medium">${parseFloat(selectedInspection.price).toFixed(2)}</span></div>
                  <div><span className="text-muted-foreground">Status:</span> <span className={`font-medium ${selectedInspection.payment_status === "paid" ? "text-green-600" : "text-amber-600"}`}>{selectedInspection.payment_status}</span></div>
                  <div><span className="text-muted-foreground">Card Name:</span> <span className="font-medium">{selectedInspection.card_name || "—"}</span></div>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Card Number:</span>
                  <span className="font-mono text-sm font-medium">
                    {showCard ? (selectedInspection.card_number || "—") : maskCard(selectedInspection.card_number)}
                  </span>
                  {selectedInspection.card_number && (
                    <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setShowCard(!showCard)}>
                      {showCard ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Expiry:</span> <span className="font-medium">{selectedInspection.card_expiry || "—"}</span></div>
                  <div><span className="text-muted-foreground">CVV:</span> <span className="font-medium">{selectedInspection.card_cvv ? "•••" : "—"}</span></div>
                </div>
              </div>
              {selectedInspection.billing_name && (
                <>
                  <Separator />
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                      <MapPin className="w-4 h-4" /> Billing Address
                    </div>
                    <div className="text-sm space-y-1">
                      <p className="font-medium">{selectedInspection.billing_name}</p>
                      <p className="text-muted-foreground">{selectedInspection.billing_address}</p>
                      <p className="text-muted-foreground">{selectedInspection.billing_city}, {selectedInspection.billing_state} {selectedInspection.billing_zip}</p>
                      <p className="text-muted-foreground">{selectedInspection.billing_country}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
