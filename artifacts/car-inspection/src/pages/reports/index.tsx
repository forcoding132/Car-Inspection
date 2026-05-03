import { useState } from "react";
import { Link } from "wouter";
import { useListInspections, getListInspectionsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Search, Plus, FileText, Car, Settings2, ShieldCheck, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export function Reports() {
  const { data: inspections, isLoading } = useListInspections({
    query: { queryKey: getListInspectionsQueryKey() }
  });

  const [search, setSearch] = useState("");
  const [conditionFilter, setConditionFilter] = useState<string>("all");

  const filteredInspections = inspections?.filter((inspection) => {
    const matchesSearch = 
      inspection.vehicle_vin?.toLowerCase().includes(search.toLowerCase()) ||
      inspection.vehicle_make.toLowerCase().includes(search.toLowerCase()) ||
      inspection.vehicle_model.toLowerCase().includes(search.toLowerCase()) ||
      inspection.vehicle_plate?.toLowerCase().includes(search.toLowerCase()) ||
      inspection.owner_name?.toLowerCase().includes(search.toLowerCase());
    
    const matchesCondition = conditionFilter === "all" || inspection.overall_condition === conditionFilter;
    
    return matchesSearch && matchesCondition;
  });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Inspection Reports
          </h1>
          <p className="text-muted-foreground">Browse, search, and filter all historical vehicle inspections.</p>
        </div>
        <Link href="/inspect">
          <Button className="gap-2">
            <Plus className="w-4 h-4" /> New Inspection
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-lg border border-border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by VIN, make, model, plate, or owner..." 
            className="pl-10 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={conditionFilter} onValueChange={setConditionFilter}>
          <SelectTrigger className="w-full sm:w-[200px] bg-background">
            <SelectValue placeholder="Filter by condition" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Conditions</SelectItem>
            <SelectItem value="excellent">Excellent</SelectItem>
            <SelectItem value="good">Good</SelectItem>
            <SelectItem value="fair">Fair</SelectItem>
            <SelectItem value="poor">Poor</SelectItem>
            <SelectItem value="fail">Fail</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : filteredInspections?.length ? (
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Vehicle</th>
                  <th className="px-6 py-4 font-medium hidden sm:table-cell">VIN / Plate</th>
                  <th className="px-6 py-4 font-medium hidden md:table-cell">Date & Inspector</th>
                  <th className="px-6 py-4 font-medium">Condition</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInspections.map((inspection) => (
                  <tr key={inspection.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">
                        {inspection.vehicle_year} {inspection.vehicle_make} {inspection.vehicle_model}
                      </div>
                      {inspection.owner_name && (
                        <div className="text-xs text-muted-foreground mt-1">Owner: {inspection.owner_name}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="font-mono text-xs">{inspection.vehicle_vin || "N/A"}</div>
                      <div className="text-muted-foreground mt-1">{inspection.vehicle_plate || "No plate"}</div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-muted-foreground">
                      <div>{format(new Date(inspection.inspection_date), "MMM d, yyyy")}</div>
                      <div className="mt-1 text-xs">{inspection.inspector_name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={
                        inspection.overall_condition === "excellent" || inspection.overall_condition === "good" ? "default" :
                        inspection.overall_condition === "fair" ? "secondary" : 
                        "destructive"
                      } className="capitalize">
                        {inspection.overall_condition}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/reports/${inspection.id}`}>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          View <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed rounded-lg bg-card text-muted-foreground">
          <ShieldCheck className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium text-foreground">No reports found</h3>
          <p className="mt-1 mb-6">We couldn't find any inspections matching your search criteria.</p>
          <Button variant="outline" onClick={() => { setSearch(""); setConditionFilter("all"); }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
