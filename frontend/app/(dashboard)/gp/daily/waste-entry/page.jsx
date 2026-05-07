"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, FileText, Droplets, Leaf, Trash } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const wasteEntrySchema = z.object({
    date: z.string().min(1, "Please select a date"),
    householdsCovered: z.coerce.number().min(0, "Cannot be negative"),
    shopsCovered: z.coerce.number().min(0, "Cannot be negative"),
    wetWaste: z.coerce.number().min(0, "Cannot be negative"),
    dryWaste: z.coerce.number().min(0, "Cannot be negative"),
    sanitaryWaste: z.coerce.number().min(0, "Cannot be negative"),
    storedWaste: z.coerce.number().min(0, "Cannot be negative"),
    dispatchedWaste: z.coerce.number().min(0, "Cannot be negative"),
});
export default function WasteEntryPage() {
  const { dailyWasteEntries, addDailyWasteEntry, fetchDailyWasteEntries, gpSetup } = useDataStore();
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(wasteEntrySchema),
        defaultValues: {
            date: new Date().toISOString().split("T")[0],
        },
    });

  useEffect(() => {
    if (gpSetup?.id) {
      fetchDailyWasteEntries(gpSetup.id).catch(() => null);
    }
  }, [gpSetup?.id, fetchDailyWasteEntries]);

    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        addDailyWasteEntry({
            id: `we-${Date.now()}`,
            gpId: gpSetup?.id || "",
            date: data.date,
            householdsCovered: data.householdsCovered,
            shopsCovered: data.shopsCovered,
            wetWaste: data.wetWaste,
            dryWaste: data.dryWaste,
            sanitaryWaste: data.sanitaryWaste,
            storedWaste: data.storedWaste,
            dispatchedWaste: data.dispatchedWaste,
            createdAt: new Date().toISOString(),
        });
        toast.success("Daily waste entry recorded successfully!");
        reset({
            date: new Date().toISOString().split("T")[0],
            householdsCovered: 0,
            shopsCovered: 0,
            wetWaste: 0,
            dryWaste: 0,
            sanitaryWaste: 0,
            storedWaste: 0,
            dispatchedWaste: 0,
        });
    };
    const recentEntries = dailyWasteEntries.slice(-10).reverse();
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Daily Waste Entry</h1>
        <p className="text-muted-foreground">
          Record your daily waste collection data
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>New Entry</CardTitle>
            <CardDescription>
              Enter today&apos;s waste collection details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="date">Date</FieldLabel>
                  <Input id="date" type="date" {...register("date")} className="bg-background"/>
                  {errors.date && (<p className="text-sm text-destructive mt-1">{errors.date.message}</p>)}
                </Field>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="householdsCovered">Households Covered</FieldLabel>
                    <Input id="householdsCovered" type="number" placeholder="0" {...register("householdsCovered")} className="bg-background"/>
                    {errors.householdsCovered && (<p className="text-sm text-destructive mt-1">{errors.householdsCovered.message}</p>)}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="shopsCovered">Shops Covered</FieldLabel>
                    <Input id="shopsCovered" type="number" placeholder="0" {...register("shopsCovered")} className="bg-background"/>
                    {errors.shopsCovered && (<p className="text-sm text-destructive mt-1">{errors.shopsCovered.message}</p>)}
                  </Field>
                </div>

                <div className="p-4 rounded-lg bg-muted/50 space-y-4">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-chart-1"/>
                    Waste Collection (in kg)
                  </p>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Field>
                      <FieldLabel htmlFor="wetWaste" className="text-xs">
                        <span className="flex items-center gap-1">
                          <Droplets className="h-3 w-3"/> Wet Waste
                        </span>
                      </FieldLabel>
                      <Input id="wetWaste" type="number" step="0.1" placeholder="0" {...register("wetWaste")} className="bg-background"/>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="dryWaste" className="text-xs">
                        <span className="flex items-center gap-1">
                          <Leaf className="h-3 w-3"/> Dry Waste
                        </span>
                      </FieldLabel>
                      <Input id="dryWaste" type="number" step="0.1" placeholder="0" {...register("dryWaste")} className="bg-background"/>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="sanitaryWaste" className="text-xs">
                        <span className="flex items-center gap-1">
                          <Trash className="h-3 w-3"/> Sanitary Waste
                        </span>
                      </FieldLabel>
                      <Input id="sanitaryWaste" type="number" step="0.1" placeholder="0" {...register("sanitaryWaste")} className="bg-background"/>
                    </Field>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="storedWaste">Stored Waste (kg)</FieldLabel>
                    <Input id="storedWaste" type="number" step="0.1" placeholder="0" {...register("storedWaste")} className="bg-background"/>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="dispatchedWaste">Dispatched Waste (kg)</FieldLabel>
                    <Input id="dispatchedWaste" type="number" step="0.1" placeholder="0" {...register("dispatchedWaste")} className="bg-background"/>
                  </Field>
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Saving...
                    </>) : ("Save Entry")}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Entries</CardTitle>
            <CardDescription>
              Last 10 daily waste collection entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentEntries.length === 0 ? (<Empty icon={FileText} title="No entries yet" description="Record your first daily waste entry"/>) : (<div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Wet</TableHead>
                      <TableHead className="text-right">Dry</TableHead>
                      <TableHead className="text-right">Sanitary</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentEntries.map((entry) => (<TableRow key={entry.id}>
                        <TableCell className="font-medium">
                          {new Date(entry.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">{entry.wetWaste}</TableCell>
                        <TableCell className="text-right">{entry.dryWaste}</TableCell>
                        <TableCell className="text-right">{entry.sanitaryWaste}</TableCell>
                        <TableCell className="text-right font-medium">
                          {(entry.wetWaste + entry.dryWaste + entry.sanitaryWaste).toFixed(1)} kg
                        </TableCell>
                      </TableRow>))}
                  </TableBody>
                </Table>
              </div>)}
          </CardContent>
        </Card>
      </div>
    </div>);
}
