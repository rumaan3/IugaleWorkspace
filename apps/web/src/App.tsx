import { Component, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ClientLoginPage from "./pages/auth/ClientLoginPage";

import ProjectsPage from "./pages/projects/ProjectsPage";
import ProjectWorkspacePage from "./pages/projects/ProjectWorkspacePage";
import ClientsPage from "./pages/clients/ClientsPage";
import ClientDetailsPage from "./pages/clients/ClientDetailsPage";
import TeamPage from "./pages/team/TeamPage";
import EmployeeDetailsPage from "./pages/team/EmployeeDetailsPage";
import TasksPage from "./pages/tasks/TasksPage";
import CalendarPage from "./pages/calendar/CalendarPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
// import BillingPage from "./pages/billing/BillingPage"; // Replaced by Invoices
import SettingsPage from "./pages/settings/SettingsPage";
import TimesheetsPage from "./pages/timesheets/TimesheetsPage";
import LeavesPage from "./pages/leaves/LeavesPage";
import EstimatesPage from "./pages/financials/EstimatesPage";
import InvoicesPage from "./pages/financials/InvoicesPage";
import PayslipsPage from "./pages/financials/PayslipsPage";
import EstimateDetailsPage from "./pages/financials/EstimateDetailsPage";
import InvoiceDetailsPage from "./pages/financials/InvoiceDetailsPage";
import PayslipDetailsPage from "./pages/financials/PayslipDetailsPage";
import ReportsPage from "./pages/reports/ReportsPage";
import ReportBuilderDetailsPage from "./pages/reports/ReportBuilderDetailsPage";
import ClientPerformancePage from "./pages/reports/ClientPerformancePage";
import SeoEngineListPage from "./pages/engines/SeoEngineListPage";
import SeoEngineWorkspacePage from "./pages/engines/SeoEngineWorkspacePage";
import SmmEngineListPage from "./pages/engines/SmmEngineListPage";
import SmmEngineWorkspacePage from "./pages/engines/SmmEngineWorkspacePage";
import WebsiteBuilderEngineListPage from "./pages/engines/WebsiteBuilderEngineListPage";
import WebsiteBuilderEngineWorkspacePage from "./pages/engines/WebsiteBuilderEngineWorkspacePage";
import NoticeBoardPage from "./pages/notice-board/NoticeBoardPage";
import NoticeDetailsPage from "./pages/notice-board/NoticeDetailsPage";
import GroupsPage from "./pages/admin/GroupsPage";
import GroupDetailsPage from "./pages/admin/GroupDetailsPage";
import NotificationsPage from "./pages/admin/NotificationsPage";
import ClientPortalPreviewPage from "./pages/clients/ClientPortalPreviewPage";
import ApprovalCenterPage from "./pages/approvals/ApprovalCenterPage";
import { Toaster } from "@/components/ui/toaster";

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <div className="max-w-md w-full rounded-lg border bg-card p-6 space-y-4">
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">
              The page failed to render. You can return to dashboard and continue.
            </p>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              onClick={() => window.location.assign("/dashboard")}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <BrowserRouter>
      <AppErrorBoundary>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Public Routes */}
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="client-login" element={<ClientLoginPage />} />
          </Route>

          {/* Protected Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
          </Route>

          <Route path="/projects" element={<DashboardLayout />}>
            <Route index element={<ProjectsPage />} />
          </Route>
          <Route path="/projects/:projectId" element={<DashboardLayout />}>
            <Route index element={<ProjectWorkspacePage />} />
          </Route>

          <Route path="/clients" element={<DashboardLayout />}>
            <Route index element={<ClientsPage />} />
          </Route>
          <Route path="/clients/:clientId" element={<DashboardLayout />}>
            <Route index element={<ClientDetailsPage />} />
          </Route>

          <Route path="/team" element={<DashboardLayout />}>
            <Route index element={<TeamPage />} />
          </Route>
          <Route path="/team/:memberId" element={<DashboardLayout />}>
            <Route index element={<EmployeeDetailsPage />} />
          </Route>

          <Route path="/tasks" element={<DashboardLayout />}>
            <Route index element={<TasksPage />} />
          </Route>

          <Route path="/calendar" element={<DashboardLayout />}>
            <Route index element={<CalendarPage />} />
          </Route>
          <Route path="/calendar/seo-content" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/engines/seo" replace />} />
          </Route>

          {/* Engines */}
          <Route path="/engines/seo" element={<DashboardLayout />}>
            <Route index element={<SeoEngineListPage />} />
          </Route>
          <Route path="/engines/seo/:clientId" element={<DashboardLayout />}>
            <Route index element={<SeoEngineWorkspacePage />} />
          </Route>
          <Route path="/engines/smm" element={<DashboardLayout />}>
            <Route index element={<SmmEngineListPage />} />
          </Route>
          <Route path="/engines/smm/:clientId" element={<DashboardLayout />}>
            <Route index element={<SmmEngineWorkspacePage />} />
          </Route>
          <Route path="/engines/website" element={<DashboardLayout />}>
            <Route index element={<WebsiteBuilderEngineListPage />} />
          </Route>
          <Route path="/engines/website/:clientId" element={<DashboardLayout />}>
            <Route index element={<WebsiteBuilderEngineWorkspacePage />} />
          </Route>

          {/* HR & Operations */}
          <Route path="/timesheets" element={<DashboardLayout />}>
            <Route index element={<TimesheetsPage />} />
          </Route>
          <Route path="/leaves" element={<DashboardLayout />}>
            <Route index element={<LeavesPage />} />
          </Route>

          {/* Financials */}
          <Route path="/financials/estimates" element={<DashboardLayout />}>
            <Route index element={<EstimatesPage />} />
          </Route>
          <Route path="/financials/estimates/:estimateId" element={<DashboardLayout />}>
            <Route index element={<EstimateDetailsPage />} />
          </Route>
          <Route path="/financials/invoices" element={<DashboardLayout />}>
            <Route index element={<InvoicesPage />} />
          </Route>
          <Route path="/financials/invoices/:invoiceId" element={<DashboardLayout />}>
            <Route index element={<InvoiceDetailsPage />} />
          </Route>
          <Route path="/financials/payslips" element={<DashboardLayout />}>
            <Route index element={<PayslipsPage />} />
          </Route>
          <Route path="/financials/payslips/:payslipId" element={<DashboardLayout />}>
            <Route index element={<PayslipDetailsPage />} />
          </Route>

          {/* General */}
          <Route path="/reports" element={<DashboardLayout />}>
            <Route index element={<ReportsPage />} />
            <Route path="builder/:reportId" element={<ReportBuilderDetailsPage />} />
            <Route path="client-performance" element={<ClientPerformancePage />} />
          </Route>
          <Route path="/notice-board" element={<DashboardLayout />}>
            <Route index element={<NoticeBoardPage />} />
          </Route>
          <Route path="/notice-board/:noticeId" element={<DashboardLayout />}>
            <Route index element={<NoticeDetailsPage />} />
          </Route>
          <Route path="/approvals" element={<DashboardLayout />}>
            <Route index element={<ApprovalCenterPage />} />
          </Route>
          <Route path="/client-portal-preview" element={<DashboardLayout />}>
            <Route index element={<ClientPortalPreviewPage />} />
          </Route>

          {/* Admin */}
          <Route path="/admin/groups" element={<DashboardLayout />}>
            <Route index element={<GroupsPage />} />
          </Route>
          <Route path="/admin/groups/:groupId" element={<DashboardLayout />}>
            <Route index element={<GroupDetailsPage />} />
          </Route>
          <Route path="/admin/notifications" element={<DashboardLayout />}>
            <Route index element={<NotificationsPage />} />
          </Route>

          <Route path="/settings" element={<DashboardLayout />}>
            <Route index element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <Toaster />
      </AppErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
