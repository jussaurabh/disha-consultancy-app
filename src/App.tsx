import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/protected-route";
import { RequirePermission } from "@/components/require-permission";
import { AppShell } from "@/components/layout/app-shell";

import LoginPage from "@/pages/login";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import AcceptInvitePage from "@/pages/invite/accept";
import InviteVerifiedPage from "@/pages/invite/verified";
import EmailConfirmedPage from "@/pages/email-confirmed";
import DashboardPage from "@/pages/dashboard";
import OrganizationsPage from "@/pages/organizations/index";
import NewOrganizationPage from "@/pages/organizations/new-org/new";
import OrganizationDetailPage from "@/pages/organizations/detail";
import NewEmployeePage from "@/pages/employees/new/new";
import EmployeeDetailPage from "@/pages/employees/detail";
import UsersPage from "@/pages/users/index";
import RolesPage from "@/pages/roles/index";
import SettingsPage from "@/pages/settings";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/invite/accept" element={<AcceptInvitePage />} />
      <Route path="/invite/verified" element={<InviteVerifiedPage />} />
      <Route path="/email-confirmed" element={<EmailConfirmedPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route
            path="/organizations"
            element={
              <RequirePermission permissionCodes={["org:list"]}>
                <OrganizationsPage />
              </RequirePermission>
            }
          />

          <Route
            path="/organizations/new"
            element={
              <RequirePermission permissionCodes={["org:create"]}>
                <NewOrganizationPage />
              </RequirePermission>
            }
          />

          <Route
            path="/organizations/:org_id/employees/new"
            element={
              <RequirePermission permissionCodes={["org_employee:create"]}>
                <NewEmployeePage />
              </RequirePermission>
            }
          />

          <Route
            path="/organizations/:id"
            element={
              <RequirePermission permissionCodes={["org:read"]}>
                <OrganizationDetailPage />
              </RequirePermission>
            }
          />

          <Route
            path="/organizations/:id/employees/:employee_id"
            element={
              <RequirePermission permissionCodes={["org_employee:read"]}>
                <EmployeeDetailPage />
              </RequirePermission>
            }
          />

          <Route
            path="/users"
            element={
              <RequirePermission permissionCodes={["consultancy_user:list"]}>
                <UsersPage />
              </RequirePermission>
            }
          />

          <Route
            path="/roles"
            element={
              <RequirePermission permissionCodes={["role:read"]}>
                <RolesPage />
              </RequirePermission>
            }
          />

          <Route path="/settings" element={<SettingsPage />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
