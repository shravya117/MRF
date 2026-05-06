"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Recycle, LayoutDashboard, Settings, Users, FileText, Package, Building2, MessageSquare, LogOut, ChevronDown, } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarSeparator, } from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, } from "@/components/ui/collapsible";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/lib/store";
const gpNavItems = [
    {
        title: "Dashboard",
        href: "/gp",
        icon: LayoutDashboard,
    },
    {
        title: "Setup",
        href: "/gp/setup",
        icon: Settings,
        items: [
            { title: "GP Setup", href: "/gp/setup" },
            { title: "Supervisors", href: "/gp/setup/supervisors" },
            { title: "Vehicles", href: "/gp/setup/vehicles" },
        ],
    },
    {
        title: "Daily Operations",
        href: "/gp/daily",
        icon: FileText,
        items: [
            { title: "Waste Entry", href: "/gp/daily/waste-entry" },
            { title: "Requests", href: "/gp/daily/requests" },
        ],
    },
];
const mrfNavItems = [
    {
        title: "Dashboard",
        href: "/mrf",
        icon: LayoutDashboard,
    },
    {
        title: "Setup",
        href: "/mrf/setup",
        icon: Settings,
        items: [
            { title: "MRF Setup", href: "/mrf/setup" },
            { title: "Vehicles", href: "/mrf/setup/vehicles" },
        ],
    },
    {
        title: "Operations",
        href: "/mrf/operations",
        icon: Package,
        items: [
            { title: "Incoming Requests", href: "/mrf/operations/requests" },
            { title: "Scheduling", href: "/mrf/operations/scheduling" },
            { title: "Waste Received", href: "/mrf/operations/received" },
            { title: "Financials", href: "/mrf/operations/financials" },
        ],
    },
];
const zpNavItems = [
    {
        title: "Dashboard",
        href: "/zp",
        icon: LayoutDashboard,
    },
    {
        title: "Setup",
        href: "/zp/setup",
        icon: Building2,
    },
    {
        title: "Administration",
        href: "/zp/admin",
        icon: Users,
        items: [
            { title: "User Management", href: "/zp/admin/users" },
            { title: "GP-MRF Mapping", href: "/zp/admin/mapping" },
            { title: "Taluk Management", href: "/zp/admin/taluks" },
        ],
    },
];
const complaintsNavItem = {
    title: "Complaints",
    href: "/complaints",
    icon: MessageSquare,
};
function getNavItemsForRole(role) {
    switch (role) {
        case "gp":
            return gpNavItems;
        case "mrf":
            return mrfNavItems;
        case "zp":
            return zpNavItems;
        default:
            return [];
    }
}
function getRoleLabel(role) {
    switch (role) {
        case "gp":
            return "Grama Panchayat";
        case "mrf":
            return "MRF Operator";
        case "zp":
            return "Zilla Panchayat";
        default:
            return "User";
    }
}
export function AppSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const navItems = getNavItemsForRole(user?.role);
    const handleLogout = () => {
        logout();
        router.push("/login");
    };
    return (<Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href={`/${user?.role || ""}`} className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Recycle className="h-5 w-5"/>
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">WMS</span>
            <span className="text-xs text-sidebar-foreground/70">
              {getRoleLabel(user?.role)}
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => item.items ? (<Collapsible key={item.href} defaultOpen={pathname.startsWith(item.href)}>
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <item.icon className="h-4 w-4"/>
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180"/>
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items.map((subItem) => (<SidebarMenuSubItem key={subItem.href}>
                              <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                                <Link href={subItem.href}>{subItem.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>) : (<SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4"/>
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith("/complaints")}>
                  <Link href="/complaints">
                    <MessageSquare className="h-4 w-4"/>
                    <span>Complaints</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full justify-start">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                  {user?.username?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-medium">{user?.username}</span>
                <span className="text-xs text-sidebar-foreground/70 capitalize">
                  {user?.role}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="text-destructive hover:text-destructive hover:bg-destructive/10">
              <LogOut className="h-4 w-4"/>
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>);
}
