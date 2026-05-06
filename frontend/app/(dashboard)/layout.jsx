"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { useAuthStore } from "@/lib/store";
function getBreadcrumbs(pathname) {
    const segments = pathname.split("/").filter(Boolean);
    const breadcrumbs = [];
    const labelMap = {
        gp: "Grama Panchayat",
        mrf: "MRF Operator",
        zp: "Zilla Panchayat",
        setup: "Setup",
        daily: "Daily Operations",
        operations: "Operations",
        admin: "Administration",
        complaints: "Complaints",
        supervisors: "Supervisors",
        vehicles: "Vehicles",
        "waste-entry": "Waste Entry",
        taluks: "Taluks",
        requests: "Requests",
        scheduling: "Scheduling",
        received: "Waste Received",
        financials: "Financials",
        users: "User Management",
        mapping: "GP-MRF Mapping",
    };
    let currentPath = "";
    segments.forEach((segment, index) => {
        currentPath += `/${segment}`;
        const label = labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
        if (index === segments.length - 1) {
            breadcrumbs.push({ label });
        }
        else {
            breadcrumbs.push({ label, href: currentPath });
        }
    });
    return breadcrumbs;
}
export default function DashboardLayout({ children, }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, user } = useAuthStore();
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }
        // Role-based route protection
        const pathRole = pathname.split("/")[1];
        if (pathRole && ["gp", "mrf", "zp"].includes(pathRole) && pathRole !== user?.role) {
            router.push(`/${user?.role}`);
        }
    }, [isAuthenticated, user, pathname, router]);
    if (!isAuthenticated) {
        return null;
    }
    const breadcrumbs = getBreadcrumbs(pathname);
    return (<SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ml-1"/>
          <Separator orientation="vertical" className="mr-2 h-4"/>
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((crumb, index) => (<BreadcrumbItem key={index}>
                  {index > 0 && <BreadcrumbSeparator />}
                  {crumb.href ? (<BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>) : (<BreadcrumbPage>{crumb.label}</BreadcrumbPage>)}
                </BreadcrumbItem>))}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>);
}
