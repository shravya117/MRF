"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const financialSchema = z.object({
    date: z.string().min(1, "Please select a date"),
    plasticSold: z.coerce.number().min(0, "Cannot be negative"),
    plasticRevenue: z.coerce.number().min(0, "Cannot be negative"),
    rdf: z.coerce.number().min(0, "Cannot be negative"),
    rdfRevenue: z.coerce.number().min(0, "Cannot be negative"),
    roadUsage: z.coerce.number().min(0, "Cannot be negative"),
    roadUsageRevenue: z.coerce.number().min(0, "Cannot be negative"),
    otherWaste: z.coerce.number().min(0, "Cannot be negative"),
    otherRevenue: z.coerce.number().min(0, "Cannot be negative"),
    expenses: z.coerce.number().min(0, "Cannot be negative"),
});
export default function FinancialsPage() {
    const { financialEntries, addFinancialEntry, mrfSetup } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(financialSchema),
        defaultValues: {
            date: new Date().toISOString().split("T")[0],
        },
    });
    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const totalRevenue = data.plasticRevenue + data.rdfRevenue + data.roadUsageRevenue + data.otherRevenue;
        const profitLoss = totalRevenue - data.expenses;
        addFinancialEntry({
            id: `fin-${Date.now()}`,
            mrfId: mrfSetup?.id || "",
            date: data.date,
            plasticSold: data.plasticSold,
            plasticRevenue: data.plasticRevenue,
            rdf: data.rdf,
            rdfRevenue: data.rdfRevenue,
            roadUsage: data.roadUsage,
            roadUsageRevenue: data.roadUsageRevenue,
            otherWaste: data.otherWaste,
            otherRevenue: data.otherRevenue,
            totalRevenue,
            expenses: data.expenses,
            profitLoss,
            createdAt: new Date().toISOString(),
        });
        toast.success("Financial entry recorded successfully!");
        reset({
            date: new Date().toISOString().split("T")[0],
        });
        setIsOpen(false);
    };
    const totalRevenue = financialEntries.reduce((acc, f) => acc + f.totalRevenue, 0);
    const totalProfit = financialEntries.reduce((acc, f) => acc + f.profitLoss, 0);
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Financial Entries</h1>
          <p className="text-muted-foreground">
            Track revenue, expenses, and profit/loss
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Add Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Financial Entry</DialogTitle>
              <DialogDescription>
                Record sales and revenue for processed waste
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="date">Date</FieldLabel>
                  <Input id="date" type="date" {...register("date")} className="bg-background"/>
                </Field>

                <div className="p-4 rounded-lg bg-muted/50 space-y-4">
                  <p className="text-sm font-medium">Sales Data</p>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="plasticSold">Plastic Sold (kg)</FieldLabel>
                      <Input id="plasticSold" type="number" step="0.1" placeholder="0" {...register("plasticSold")} className="bg-background"/>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="plasticRevenue">Plastic Revenue (INR)</FieldLabel>
                      <Input id="plasticRevenue" type="number" placeholder="0" {...register("plasticRevenue")} className="bg-background"/>
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="rdf">RDF (kg)</FieldLabel>
                      <Input id="rdf" type="number" step="0.1" placeholder="0" {...register("rdf")} className="bg-background"/>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="rdfRevenue">RDF Revenue (INR)</FieldLabel>
                      <Input id="rdfRevenue" type="number" placeholder="0" {...register("rdfRevenue")} className="bg-background"/>
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="roadUsage">Road Usage (kg)</FieldLabel>
                      <Input id="roadUsage" type="number" step="0.1" placeholder="0" {...register("roadUsage")} className="bg-background"/>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="roadUsageRevenue">Road Usage Revenue (INR)</FieldLabel>
                      <Input id="roadUsageRevenue" type="number" placeholder="0" {...register("roadUsageRevenue")} className="bg-background"/>
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="otherWaste">Other Waste (kg)</FieldLabel>
                      <Input id="otherWaste" type="number" step="0.1" placeholder="0" {...register("otherWaste")} className="bg-background"/>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="otherRevenue">Other Revenue (INR)</FieldLabel>
                      <Input id="otherRevenue" type="number" placeholder="0" {...register("otherRevenue")} className="bg-background"/>
                    </Field>
                  </div>
                </div>

                <Field>
                  <FieldLabel htmlFor="expenses">Total Expenses (INR)</FieldLabel>
                  <Input id="expenses" type="number" placeholder="0" {...register("expenses")} className="bg-background"/>
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Saving...
                    </>) : ("Save Entry")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary"/>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Profit/Loss</p>
                <p className={`text-2xl font-bold ${totalProfit >= 0 ? "text-accent" : "text-destructive"}`}>
                  {totalProfit >= 0 ? "+" : ""}₹{totalProfit.toLocaleString()}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${totalProfit >= 0 ? "bg-accent/10" : "bg-destructive/10"}`}>
                {totalProfit >= 0 ? (<TrendingUp className="h-5 w-5 text-accent"/>) : (<TrendingDown className="h-5 w-5 text-destructive"/>)}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Entries</p>
                <p className="text-2xl font-bold">{financialEntries.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-chart-3/10">
                <DollarSign className="h-5 w-5 text-chart-3"/>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Financial History</CardTitle>
          <CardDescription>
            All financial entries for your MRF
          </CardDescription>
        </CardHeader>
        <CardContent>
          {financialEntries.length === 0 ? (<Empty icon={DollarSign} title="No entries yet" description="Add your first financial entry"/>) : (<div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Plastic</TableHead>
                    <TableHead className="text-right">RDF</TableHead>
                    <TableHead className="text-right">Road Usage</TableHead>
                    <TableHead className="text-right">Total Revenue</TableHead>
                    <TableHead className="text-right">Expenses</TableHead>
                    <TableHead className="text-right">Profit/Loss</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {financialEntries.map((entry) => (<TableRow key={entry.id}>
                      <TableCell className="font-medium">
                        {new Date(entry.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">₹{entry.plasticRevenue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₹{entry.rdfRevenue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₹{entry.roadUsageRevenue.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-medium">
                        ₹{entry.totalRevenue.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        ₹{entry.expenses.toLocaleString()}
                      </TableCell>
                      <TableCell className={`text-right font-medium ${entry.profitLoss >= 0 ? "text-accent" : "text-destructive"}`}>
                        {entry.profitLoss >= 0 ? "+" : ""}₹{entry.profitLoss.toLocaleString()}
                      </TableCell>
                    </TableRow>))}
                </TableBody>
              </Table>
            </div>)}
        </CardContent>
      </Card>
    </div>);
}
