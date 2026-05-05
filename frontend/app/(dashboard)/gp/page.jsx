"use client";
import { Home, Users, Truck, FileText, Package, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useDataStore } from "@/lib/store";
export default function GPDashboard() {
    const { gpSetup, supervisors, gpVehicles, dailyWasteEntries, wasteRequests } = useDataStore();
    const stats = [
        {
            title: "Households",
            value: gpSetup?.households || 0,
            icon: Home,
            color: "text-chart-1",
            bgColor: "bg-chart-1/10",
        },
        {
            title: "Shops",
            value: gpSetup?.shops || 0,
            icon: Package,
            color: "text-chart-2",
            bgColor: "bg-chart-2/10",
        },
        {
            title: "Supervisors",
            value: supervisors.length,
            icon: Users,
            color: "text-chart-3",
            bgColor: "bg-chart-3/10",
        },
        {
            title: "Vehicles",
            value: gpVehicles.length,
            icon: Truck,
            color: "text-chart-4",
            bgColor: "bg-chart-4/10",
        },
    ];
    const recentEntries = dailyWasteEntries.slice(-5).reverse();
    const pendingRequests = wasteRequests.filter((r) => r.status === "pending").length;
    return (<div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-foreground">Grama Panchayat Dashboard</h1>
        <p className="text-muted-foreground">
          {gpSetup ? `Welcome to ${gpSetup.gpName}` : "Complete your GP setup to get started"}
        </p>
      </div>

      {!gpSetup?.isComplete && (<Card className="border-warning bg-warning/5">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-warning-foreground">Setup Incomplete</p>
              <p className="text-sm text-muted-foreground">
                Complete the one-time setup to enable daily operations
              </p>
            </div>
            <Button asChild>
              <Link href="/gp/setup">Complete Setup</Link>
            </Button>
          </CardContent>
        </Card>)}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (<Card key={stat.title} className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`}/>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value.toLocaleString()}</div>
            </CardContent>
          </Card>))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Waste Entries</CardTitle>
                <CardDescription>Last 5 daily waste collection entries</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/gp/daily/waste-entry">Add Entry</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentEntries.length === 0 ? (<div className="flex flex-col items-center justify-center py-8 text-center">
                <FileText className="h-10 w-10 text-muted-foreground/50 mb-2"/>
                <p className="text-muted-foreground">No entries yet</p>
                <p className="text-sm text-muted-foreground">
                  Start adding daily waste collection data
                </p>
              </div>) : (<div className="space-y-3">
                {recentEntries.map((entry) => (<div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-medium text-sm">{new Date(entry.date).toLocaleDateString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {entry.householdsCovered} households covered
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {(entry.wetWaste + entry.dryWaste + entry.sanitaryWaste).toFixed(1)} kg
                      </p>
                      <p className="text-xs text-muted-foreground">Total waste</p>
                    </div>
                  </div>))}
              </div>)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Request Status</CardTitle>
                <CardDescription>Track your waste pickup requests</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/gp/daily/requests">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-warning/10">
                    <TrendingUp className="h-5 w-5 text-warning"/>
                  </div>
                  <div>
                    <p className="font-medium">Pending Requests</p>
                    <p className="text-sm text-muted-foreground">
                      Awaiting MRF response
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-lg px-3">
                  {pendingRequests}
                </Badge>
              </div>

              {wasteRequests.slice(0, 3).map((request) => (<div key={request.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                  <div>
                    <p className="font-medium text-sm">{request.quantity} kg</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={request.status === "completed"
                ? "default"
                : request.status === "rejected"
                    ? "destructive"
                    : "secondary"} className="capitalize">
                    {request.status}
                  </Badge>
                </div>))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
