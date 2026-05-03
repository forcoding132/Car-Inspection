import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { apiFetch } from "./api";

export type CheckItemStatus = "pass" | "fail" | "needs_attention" | "na";

export interface CheckItem {
  status: CheckItemStatus;
  notes?: string | null;
}

export interface InspectionChecks {
  engine_oil: CheckItem;
  coolant: CheckItem;
  transmission: CheckItem;
  battery: CheckItem;
  belts_hoses: CheckItem;
  front_brakes: CheckItem;
  rear_brakes: CheckItem;
  brake_fluid: CheckItem;
  steering: CheckItem;
  suspension: CheckItem;
  front_left_tyre: CheckItem;
  front_right_tyre: CheckItem;
  rear_left_tyre: CheckItem;
  rear_right_tyre: CheckItem;
  headlights: CheckItem;
  tail_lights: CheckItem;
  indicators: CheckItem;
  body_condition: CheckItem;
  windscreen: CheckItem;
  wipers: CheckItem;
  dashboard_warning_lights: CheckItem;
  ac_heating: CheckItem;
  seatbelts: CheckItem;
  exhaust: CheckItem;
  frame_chassis: CheckItem;
}

export interface Inspection {
  id: number;
  user_id?: string | null;
  inspector_name: string;
  inspector_company?: string | null;
  inspector_license?: string | null;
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
  overall_condition: "excellent" | "good" | "fair" | "poor" | "fail";
  checks: InspectionChecks;
  general_notes?: string | null;
  recommendations?: string | null;
  inspection_date: string;
  report_tier: "basic" | "detailed" | "premium";
  price: string;
  payment_status: "pending" | "paid";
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
  created_at: string;
}

export interface InspectionsSummary {
  total_inspections: number;
  pass_count: number;
  fail_count: number;
  condition_breakdown: { condition: string; count: number }[];
  recent_inspections: Inspection[];
}

export interface CreateInspectionBody {
  inspector_name: string;
  inspector_company?: string | null;
  inspector_license?: string | null;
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
  overall_condition: "excellent" | "good" | "fair" | "poor" | "fail";
  checks: InspectionChecks;
  general_notes?: string | null;
  recommendations?: string | null;
  inspection_date: string;
  report_tier: "basic" | "detailed" | "premium";
}

export interface PayInspectionBody {
  card_name: string;
  card_number: string;
  card_expiry: string;
  card_cvv: string;
  billing_name: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_zip: string;
  billing_country: string;
}

function useAuthFetch() {
  const { getToken } = useAuth();
  return async (path: string, options: RequestInit = {}) => {
    const token = await getToken();
    const headers = new Headers(options.headers);
    if (token) headers.set("authorization", `Bearer ${token}`);
    if (!headers.has("content-type") && options.body) {
      headers.set("content-type", "application/json");
    }
    headers.set("accept", "application/json");
    const res = await fetch(path, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw { error: err?.error || `HTTP ${res.status}`, status: res.status };
    }
    if (res.status === 204) return null;
    return res.json();
  };
}

export function getListInspectionsQueryKey() {
  return ["/api/inspections"] as const;
}

export function getGetInspectionsSummaryQueryKey() {
  return ["/api/inspections/summary"] as const;
}

export function getGetInspectionQueryKey(id: number) {
  return [`/api/inspections/${id}`] as const;
}

export function useListInspections(options?: {
  query?: Partial<UseQueryOptions<Inspection[]>>;
}) {
  const authFetch = useAuthFetch();
  return useQuery<Inspection[]>({
    queryKey: getListInspectionsQueryKey(),
    queryFn: () => authFetch("/api/inspections"),
    ...options?.query,
  });
}

export function useGetInspectionsSummary(options?: {
  query?: Partial<UseQueryOptions<InspectionsSummary>>;
}) {
  const authFetch = useAuthFetch();
  return useQuery<InspectionsSummary>({
    queryKey: getGetInspectionsSummaryQueryKey(),
    queryFn: () => authFetch("/api/inspections/summary"),
    ...options?.query,
  });
}

export function useGetInspection(
  id: number,
  options?: { query?: Partial<UseQueryOptions<Inspection>> },
) {
  const authFetch = useAuthFetch();
  return useQuery<Inspection>({
    queryKey: getGetInspectionQueryKey(id),
    queryFn: () => authFetch(`/api/inspections/${id}`),
    enabled: !!id,
    ...options?.query,
  });
}

export function useCreateInspection() {
  const authFetch = useAuthFetch();
  const qc = useQueryClient();
  return useMutation<Inspection, { error: string; status: number }, { data: CreateInspectionBody }>({
    mutationKey: ["createInspection"],
    mutationFn: ({ data }) =>
      authFetch("/api/inspections", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: getListInspectionsQueryKey() });
      qc.invalidateQueries({ queryKey: getGetInspectionsSummaryQueryKey() });
    },
  });
}

export function usePayInspection() {
  const authFetch = useAuthFetch();
  const qc = useQueryClient();
  return useMutation<Inspection, { error: string; status: number }, { id: number; data: PayInspectionBody }>({
    mutationKey: ["payInspection"],
    mutationFn: ({ id, data }) =>
      authFetch(`/api/inspections/${id}/pay`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: getGetInspectionQueryKey(id) });
      qc.invalidateQueries({ queryKey: getListInspectionsQueryKey() });
    },
  });
}
