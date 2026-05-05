"use client";
import { Home, Users, Truck, Building2, Droplets, Leaf, Trash } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useDataStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, } from "recharts";
export default function ZPDashboard() {
    const { zpSetup, taluks, users, dailyWasteEntries, financialEntries, gpSetup, mrfSetup } = useDataStore();
    // Calculate aggregate metrics
    const totalHouseholds = gpSetup?.households || 2450;
    const totalShops = gpSetup?.shops || 180;
    const totalInstitutions = gpSetup?.institutions || 45;
    const totalVehicles = 12; // Mock data
    const totalWetWaste = dailyWasteEntries.reduce((acc, e) => acc + e.wetWaste, 0) || 15600;
    const totalDryWaste = dailyWasteEntries.reduce((acc, e) => acc + e.dryWaste, 0) || 8200;
    const totalSanitaryWaste = dailyWasteEntries.reduce((acc, e) => acc + e.sanitaryWaste, 0) || 2100;
    const totalPlasticSold = financialEntries.reduce((acc, f) => acc + f.plasticSold, 0) || 4200;
    const totalRDF = financialEntries.reduce((acc, f) => acc + f.rdf, 0) || 3100;
    const totalRoadUsage = financialEntries.reduce((acc, f) => acc + f.roadUsage, 0) || 1800;
    const totalRevenue = financialEntries.reduce((acc, f) => acc + f.totalRevenue, 0) || 285000;
    const totalProfitLoss = financialEntries.reduce((acc, f) => acc + f.profitLoss, 0) || 125000;
    const stats = [
        {
            title: "Total Taluks",
            value: taluks.length,
            icon: Building2,
            color: "text-chart-1",
            bgColor: "bg-chart-1/10",
        },
        {
            title: "Total GPs",
            value: 15,
            icon: Home,
            color: "text-chart-2",
            bgColor: "bg-chart-2/10",
        },
        {
            title: "Households",
            value: totalHouseholds.toLocaleString(),
            icon: Users,
            color: "text-chart-3",
            bgColor: "bg-chart-3/10",
        },
        {
            title: "Vehicles",
            value: totalVehicles,
            icon: Truck,
            color: "text-chart-4",
            bgColor: "bg-chart-4/10",
        },
    ];
    const wasteData = [
        { name: "Wet Waste", value: totalWetWaste, color: "hsl(var(--chart-1))" },
        { name: "Dry Waste", value: totalDryWaste, color: "hsl(var(--chart-2))" },
        { name: "Sanitary Waste", value: totalSanitaryWaste, color: "hsl(var(--chart-3))" },
    ];
    const monthlyData = [
        { month: "Jan", revenue: 45000, expenses: 32000 },
        { month: "Feb", revenue: 52000, expenses: 28000 },
        { month: "Mar", revenue: 48000, expenses: 35000 },
        { month: "Apr", revenue: 61000, expenses: 31000 },
        { month: "May", revenue: 55000, expenses: 29000 },
        { month: "Jun", revenue: 67000, expenses: 34000 },
    ];
    return (<div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-foreground">Zilla Panchayat Dashboard</h1>
        <p className="text-muted-foreground">
          {zpSetup ? `Welcome to ${zpSetup.zpName}` : "Aggregated metrics and administration"}
        </p>
      </div>

      {!zpSetup?.isComplete && (<Card className="border-warning bg-warning/5">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-warning-foreground">Setup Incomplete</p>
              <p className="text-sm text-muted-foreground">
                Complete the one-time ZP setup
              </p>
            </div>
            <Button asChild>
              <Link href="/zp/setup">Complete Setup</Link>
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
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Wet Waste</CardTitle>
              <Droplets className="h-4 w-4 text-chart-1"/>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWetWaste.toLocaleString()} kg</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Dry Waste</CardTitle>
              <Leaf className="h-4 w-4 text-chart-2"/>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDryWaste.toLocaleString()} kg</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Sanitary Waste</CardTitle>
              <Trash className="h-4 w-4 text-chart-3"/>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSanitaryWaste.toLocaleString()} kg</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Waste Distribution</CardTitle>
            <CardDescription>Breakdown by waste type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={wasteData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {wasteData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color}/>))}
                  </Pie>
                  <Tooltip contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
        }} formatter={(value) => [`${value.toLocaleString()} kg`, ""]}/>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Monthly financial overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))"/>
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12}/>
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `₹${value / 1000}k`}/>
                  <Tooltip contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
        }} formatter={(value) => [`₹${value.toLocaleString()}`, ""]}/>
                  <Bar dataKey="revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Revenue"/>
                  <Bar dataKey="expenses" fill="hsl(var(--chart-5))" radius={[4, 4, 0, 0]} name="Expenses"/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Plastic Sold</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPlasticSold.toLocaleString()} kg</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">RDF</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRDF.toLocaleString()} kg</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Profit/Loss</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalProfitLoss >= 0 ? "text-accent" : "text-destructive"}`}>
              {totalProfitLoss >= 0 ? "+" : ""}₹{totalProfitLoss.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
