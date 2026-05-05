"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const vehicleSchema = z.object({
    registrationNumber: z.string().min(5, "Please enter a valid registration number"),
    vehicleType: z.enum(["truck", "mini-truck", "auto", "tractor"]),
    condition: z.enum(["excellent", "good", "fair", "poor"]),
});
const vehicleTypes = [
    { value: "truck", label: "Truck" },
    { value: "mini-truck", label: "Mini Truck" },
    { value: "auto", label: "Auto" },
    { value: "tractor", label: "Tractor" },
];
const conditions = [
    { value: "excellent", label: "Excellent" },
    { value: "good", label: "Good" },
    { value: "fair", label: "Fair" },
    { value: "poor", label: "Poor" },
];
function getConditionBadgeVariant(condition) {
    switch (condition) {
        case "excellent":
            return "default";
        case "good":
            return "secondary";
        case "fair":
            return "outline";
        case "poor":
            return "destructive";
        default:
            return "secondary";
    }
}
export default function MRFVehiclesPage() {
    const { mrfVehicles, addMRFVehicle, mrfSetup } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(vehicleSchema),
    });
    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        addMRFVehicle({
            id: `mv-${Date.now()}`,
            uuid: crypto.randomUUID(),
            registrationNumber: data.registrationNumber.toUpperCase(),
            vehicleType: data.vehicleType,
            condition: data.condition,
            assignedTo: mrfSetup?.id || "",
            createdAt: new Date().toISOString(),
        });
        toast.success("Vehicle added successfully!");
        reset();
        setIsOpen(false);
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">MRF Vehicle Management</h1>
          <p className="text-muted-foreground">
            Manage vehicles for waste collection
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Add Vehicle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Vehicle</DialogTitle>
              <DialogDescription>
                Enter the vehicle details to add it to your MRF fleet
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="registrationNumber">Registration Number</FieldLabel>
                  <Input id="registrationNumber" placeholder="e.g., KA-01-CD-5678" {...register("registrationNumber")} className="bg-background uppercase"/>
                  {errors.registrationNumber && (<p className="text-sm text-destructive mt-1">{errors.registrationNumber.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="vehicleType">Vehicle Type</FieldLabel>
                  <Select onValueChange={(value) => setValue("vehicleType", value)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select vehicle type"/>
                    </SelectTrigger>
                    <SelectContent>
                      {vehicleTypes.map((type) => (<SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.vehicleType && (<p className="text-sm text-destructive mt-1">{errors.vehicleType.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="condition">Condition</FieldLabel>
                  <Select onValueChange={(value) => setValue("condition", value)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select condition"/>
                    </SelectTrigger>
                    <SelectContent>
                      {conditions.map((c) => (<SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.condition && (<p className="text-sm text-destructive mt-1">{errors.condition.message}</p>)}
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Adding...
                    </>) : ("Add Vehicle")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>MRF Vehicles</CardTitle>
          <CardDescription>
            List of all vehicles in your MRF fleet
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mrfVehicles.length === 0 ? (<Empty icon={Truck} title="No vehicles yet" description="Add your first vehicle to get started"/>) : (<Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Registration No.</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>UUID</TableHead>
                  <TableHead>Added On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mrfVehicles.map((vehicle) => (<TableRow key={vehicle.id}>
                    <TableCell className="font-medium font-mono">
                      {vehicle.registrationNumber}
                    </TableCell>
                    <TableCell className="capitalize">
                      {vehicle.vehicleType.replace("-", " ")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getConditionBadgeVariant(vehicle.condition)} className="capitalize">
                        {vehicle.condition}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {vehicle.uuid.slice(0, 8)}...
                    </TableCell>
                    <TableCell>
                      {new Date(vehicle.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>)}
        </CardContent>
      </Card>
    </div>);
}
