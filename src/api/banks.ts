import { apiClient } from "@/lib/api-client";

export interface Bank {
  _id: string;
  name: string;
}

export const banksApi = {
  getBanks: () => apiClient.get<Bank[]>("/api/banks").then((r) => r.data),
};
