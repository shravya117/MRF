"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, MapPin, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const talukSchema = z.object({
    talukName: z.string().min(2, "Taluk name is required"),
    contact: z.string().min(10, "Valid contact is required"),
    households: z.string().optional(),
    shops: z.string().optional(),
    institutions: z.string().optional(),
    swmSheds: z.string().optional(),
    vehiclesCount: z.string().optional(),
});
export default function TalukManagementPage() {
    const { taluks, fetchTaluks, createTaluk } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(talukSchema),
    });
    useEffect(() => {
        if (taluks.length === 0) {
            fetchTaluks().catch(() => null);
        }
    }, [fetchTaluks, taluks.length]);
    const onSubmit = async (data) => {
        const result = await createTaluk({
            talukName: data.talukName,
            contact: data.contact,
            households: Number(data.households || 0),
            shops: Number(data.shops || 0),
            institutions: Number(data.institutions || 0),
            swmSheds: Number(data.swmSheds || 0),
            vehiclesCount: Number(data.vehiclesCount || 0),
            createdAt: new Date().toISOString(),
        });
        if (result) {
            toast.success("Taluk created successfully!");
            reset();
            setIsOpen(false);
        }
        else {
            toast.error("Failed to create taluk");
        }
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Taluk Management</h1>
          <p className="text-muted-foreground">Create and view taluks for Zilla Panchayat administration</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Create Taluk
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Taluk</DialogTitle>
              <DialogDescription>Add taluk details so they can be assigned during GP and MRF onboarding</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="talukName">Taluk Name</FieldLabel>
                  <Input id="talukName" placeholder="Enter taluk name" {...register("talukName")} className="bg-background" />
                  {errors.talukName && (<p className="text-sm text-destructive mt-1">{errors.talukName.message}</p>)}
                </Field>
                <Field>
                  <FieldLabel htmlFor="contact">Contact Number</FieldLabel>
                  <Input id="contact" placeholder="Enter contact number" {...register("contact")} className="bg-background" />
                  {errors.contact && (<p className="text-sm text-destructive mt-1">{errors.contact.message}</p>)}
                </Field>
                <Field>
                  <FieldLabel htmlFor="households">Households</FieldLabel>
                  <Input id="households" type="number" placeholder="Total households" {...register("households")} className="bg-background" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="shops">Commercial Shops</FieldLabel>
                  <Input id="shops" type="number" placeholder="Total shops" {...register("shops")} className="bg-background" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="institutions">Institutions</FieldLabel>
                  <Input id="institutions" type="number" placeholder="Total institutions" {...register("institutions")} className="bg-background" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="swmSheds">SWM Sheds</FieldLabel>
                  <Input id="swmSheds" type="number" placeholder="Number of SWM sheds" {...register("swmSheds")} className="bg-background" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="vehiclesCount">Waste Vehicles</FieldLabel>
                  <Input id="vehiclesCount" type="number" placeholder="Number of collection vehicles" {...register("vehiclesCount")} className="bg-background" />
                </Field>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Saving...</>) : ("Create Taluk")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/50">
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Taluks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{taluks.length}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Zones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{taluks.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Taluk list</CardTitle>
          <CardDescription>All taluks created by Zilla Panchayat</CardDescription>
        </CardHeader>
        <CardContent>
          {taluks.length === 0 ? (<Empty icon={MapPin} title="No taluks yet" description="Create your first taluk" />) : (<Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Taluk</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Households</TableHead>
                    <TableHead>SWM Sheds</TableHead>
                    <TableHead>Vehicles</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taluks.map((taluk) => (<TableRow key={taluk.id}>
                        <TableCell className="font-medium">{taluk.taluk_name || taluk.name}</TableCell>
                        <TableCell>{taluk.contact || "-"}</TableCell>
                        <TableCell>{taluk.households ?? 0}</TableCell>
                        <TableCell>{taluk.swm_sheds ?? 0}</TableCell>
                        <TableCell>{taluk.vehicles_count ?? 0}</TableCell>
                      </TableRow>))}
                </TableBody>
              </Table>)}
        </CardContent>
      </Card>
    </div>);
}
