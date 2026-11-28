import { useQuery } from "@tanstack/react-query";
import { banksApi } from "@/api/banks";

export function useBanksQuery() {
  return useQuery({ queryKey: ["banks"], queryFn: banksApi.getBanks, staleTime: 5 * 60_000 });
}
