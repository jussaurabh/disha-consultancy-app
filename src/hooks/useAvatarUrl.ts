import { useQuery } from "@tanstack/react-query";
import { employeesApi } from "@/api/employees";

interface UseAvatarUrlOptions {
  orgId: string;
  employeeId: string;
  consultancyId: string;
  employeePhoto: string | null;
}

export function useAvatarUrl({
  orgId,
  employeeId,
  consultancyId,
  employeePhoto,
}: UseAvatarUrlOptions) {
  return useQuery({
    queryKey: ["avatar-url", orgId, employeeId],
    queryFn: () =>
      employeesApi
        .getAvatarUrl(orgId, employeeId, consultancyId)
        .then((r) => r.data),
    enabled: !!employeePhoto,
    staleTime: 5 * 24 * 60 * 60 * 1000, // 5 days
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}