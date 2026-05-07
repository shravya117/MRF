"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Pencil, Plus, Trash2, Truck } from "lucide-react";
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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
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

function formatVehicleDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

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

export default function VehiclesPage() {
    const { gpVehicles, addGPVehicle, updateGPVehicle, deleteGPVehicle, fetchGPVehicles, gpSetup } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(vehicleSchema),
    });

    useEffect(() => {
        if (gpSetup?.id) {
            fetchGPVehicles(gpSetup.id).catch(() => null);
        }
    }, [gpSetup?.id, fetchGPVehicles]);

    const openAddDialog = () => {
        setSelectedVehicle(null);
        reset();
        setIsOpen(true);
    };

    const openEditDialog = (vehicle) => {
        setSelectedVehicle(vehicle);
        reset({
            registrationNumber: vehicle.registrationNumber,
            vehicleType: vehicle.vehicleType,
            condition: vehicle.condition,
        });
        setIsOpen(true);
    };

    const hasDuplicateRegistration = (registrationNumber) => {
        const normalizedRegistration = registrationNumber.trim().toUpperCase();
        return gpVehicles.some((vehicle) => vehicle.id !== selectedVehicle?.id && String(vehicle.registrationNumber || "").trim().toUpperCase() === normalizedRegistration);
    };

    const onSubmit = async (data) => {
        const registrationNumber = data.registrationNumber.trim().toUpperCase();
        if (hasDuplicateRegistration(registrationNumber)) {
            toast.error("Vehicle registration number must be unique within this GP");
            return;
        }

        await new Promise((resolve) => setTimeout(resolve, 500));

        if (selectedVehicle) {
            await updateGPVehicle(selectedVehicle.id, {
                registrationNumber,
                vehicleType: data.vehicleType,
                condition: data.condition,
            });
            toast.success("Vehicle updated successfully!");
        }
        else {
            await addGPVehicle({
                id: `v-${Date.now()}`,
                uuid: crypto.randomUUID(),
                registrationNumber,
                vehicleType: data.vehicleType,
                condition: data.condition,
                assignedTo: gpSetup?.id || "",
                createdAt: new Date().toISOString(),
            });
            toast.success("Vehicle added successfully!");
        }

        reset();
        setSelectedVehicle(null);
        setIsOpen(false);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        await deleteGPVehicle(deleteTarget.id);
        toast.success("Vehicle deleted successfully!");
        setDeleteTarget(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Vehicle Management</h1>
                    <p className="text-muted-foreground">Manage vehicles assigned to your GP</p>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={openAddDialog}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Vehicle
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{selectedVehicle ? "Edit Vehicle" : "Add New Vehicle"}</DialogTitle>
                            <DialogDescription>
                                {selectedVehicle ? "Update the vehicle details in your fleet" : "Enter the vehicle details to add it to your fleet"}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="registrationNumber">Registration Number</FieldLabel>
                                    <Input id="registrationNumber" placeholder="e.g., KA-01-AB-1234" {...register("registrationNumber")} className="bg-background uppercase" />
                                    {errors.registrationNumber && (<p className="text-sm text-destructive mt-1">{errors.registrationNumber.message}</p>)}
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="vehicleType">Vehicle Type</FieldLabel>
                                    <Select onValueChange={(value) => setValue("vehicleType", value)}>
                                        <SelectTrigger className="bg-background">
                                            <SelectValue placeholder="Select vehicle type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {vehicleTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.vehicleType && (<p className="text-sm text-destructive mt-1">{errors.vehicleType.message}</p>)}
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="condition">Condition</FieldLabel>
                                    <Select onValueChange={(value) => setValue("condition", value)}>
                                        <SelectTrigger className="bg-background">
                                            <SelectValue placeholder="Select condition" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {conditions.map((condition) => (
                                                <SelectItem key={condition.value} value={condition.value}>
                                                    {condition.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.condition && (<p className="text-sm text-destructive mt-1">{errors.condition.message}</p>)}
                                </Field>

                                <Button type="submit" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            {selectedVehicle ? "Saving..." : "Adding..."}
                                        </>
                                    ) : (
                                        selectedVehicle ? "Update Vehicle" : "Add Vehicle"
                                    )}
                                </Button>
                            </FieldGroup>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Vehicles</CardTitle>
                    <CardDescription>List of all vehicles in your GP fleet</CardDescription>
                </CardHeader>
                <CardContent>
                    {gpVehicles.length === 0 ? (
                        <Empty icon={Truck} title="No vehicles yet" description="Add your first vehicle to get started" />
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Registration No.</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Condition</TableHead>
                                    <TableHead>Added On</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {gpVehicles.map((vehicle) => (
                                    <TableRow key={vehicle.id}>
                                        <TableCell className="font-medium font-mono">{vehicle.registrationNumber}</TableCell>
                                        <TableCell className="capitalize">{vehicle.vehicleType.replace("-", " ")}</TableCell>
                                        <TableCell>
                                            <Badge variant={getConditionBadgeVariant(vehicle.condition)} className="capitalize">
                                                {vehicle.condition}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{formatVehicleDate(vehicle.createdAt)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => openEditDialog(vehicle)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(vehicle)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Vehicle</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this vehicle? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
