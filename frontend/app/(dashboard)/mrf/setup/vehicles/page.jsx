"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Truck, Edit2, Trash2 } from "lucide-react";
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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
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
    const { mrfVehicles, fetchMRFVehicles, addMRFVehicle, updateMRFVehicle, deleteMRFVehicle, mrfSetup } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [deleteVehicle, setDeleteVehicle] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const { register, handleSubmit, setValue, reset, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(vehicleSchema),
    });

    const vehicleTypeValue = watch("vehicleType");
    const conditionValue = watch("condition");

    // Fetch vehicles on mount
    useEffect(() => {
        if (mrfSetup?.id) {
            setIsLoading(true);
            fetchMRFVehicles(mrfSetup.id).finally(() => setIsLoading(false));
        }
    }, [mrfSetup?.id, fetchMRFVehicles]);

    const onSubmit = async (data) => {
        if (!mrfSetup?.id) {
            toast.error("MRF setup not found");
            return;
        }

        try {
            if (editingVehicle) {
                // Update existing vehicle
                await updateMRFVehicle(editingVehicle.id, {
                    registrationNumber: data.registrationNumber,
                    vehicleType: data.vehicleType,
                    condition: data.condition,
                });
                toast.success("Vehicle updated successfully!");
            } else {
                // Add new vehicle
                await addMRFVehicle({
                    registrationNumber: data.registrationNumber,
                    vehicleType: data.vehicleType,
                    condition: data.condition,
                    mrfId: mrfSetup.id,
                });
                toast.success("Vehicle added successfully!");
            }
            reset();
            setEditingVehicle(null);
            setIsOpen(false);
        } catch (error) {
            if (error.message?.includes("already exists")) {
                toast.error("This registration number already exists");
            } else {
                toast.error(error.message || "Failed to save vehicle");
            }
        }
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setValue("registrationNumber", vehicle.registrationNumber);
        setValue("vehicleType", vehicle.vehicleType);
        setValue("condition", vehicle.condition);
        setIsOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteVehicle) return;
        try {
            await deleteMRFVehicle(deleteVehicle.id);
            toast.success("Vehicle deleted successfully!");
            setDeleteVehicle(null);
        } catch (error) {
            toast.error("Failed to delete vehicle");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">MRF Vehicle Management</h1>
                    <p className="text-muted-foreground">
                        Manage vehicles for waste collection
                    </p>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            setEditingVehicle(null);
                            reset();
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Vehicle
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
                            </DialogTitle>
                            <DialogDescription>
                                {editingVehicle ? "Update vehicle details" : "Enter the vehicle details to add it to your MRF fleet"}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="registrationNumber">Registration Number</FieldLabel>
                                    <Input
                                        id="registrationNumber"
                                        placeholder="e.g., KA-01-CD-5678"
                                        {...register("registrationNumber")}
                                        className="bg-background uppercase"
                                    />
                                    {errors.registrationNumber && (
                                        <p className="text-sm text-destructive mt-1">{errors.registrationNumber.message}</p>
                                    )}
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="vehicleType">Vehicle Type</FieldLabel>
                                    <Select value={vehicleTypeValue} onValueChange={(value) => setValue("vehicleType", value)}>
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
                                    {errors.vehicleType && (
                                        <p className="text-sm text-destructive mt-1">{errors.vehicleType.message}</p>
                                    )}
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="condition">Condition</FieldLabel>
                                    <Select value={conditionValue} onValueChange={(value) => setValue("condition", value)}>
                                        <SelectTrigger className="bg-background">
                                            <SelectValue placeholder="Select condition" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {conditions.map((c) => (
                                                <SelectItem key={c.value} value={c.value}>
                                                    {c.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.condition && (
                                        <p className="text-sm text-destructive mt-1">{errors.condition.message}</p>
                                    )}
                                </Field>

                                <Button type="submit" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            {editingVehicle ? "Updating..." : "Adding..."}
                                        </>
                                    ) : editingVehicle ? "Update Vehicle" : "Add Vehicle"}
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
                        List of all vehicles in your MRF fleet ({mrfVehicles.length})
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : mrfVehicles.length === 0 ? (
                        <Empty
                            icon={Truck}
                            title="No vehicles yet"
                            description="Add your first vehicle to get started"
                        />
                    ) : (
                        <div className="overflow-x-auto">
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
                                    {mrfVehicles.map((vehicle) => (
                                        <TableRow key={vehicle.id}>
                                            <TableCell className="font-medium font-mono">
                                                {vehicle.registrationNumber}
                                            </TableCell>
                                            <TableCell className="capitalize">
                                                {vehicle.vehicleType.replace("-", " ")}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getConditionBadgeVariant(vehicle.condition)}
                                                    className="capitalize"
                                                >
                                                    {vehicle.condition}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(vehicle.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEdit(vehicle)}
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() => setDeleteVehicle(vehicle)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <AlertDialog open={!!deleteVehicle} onOpenChange={(open) => !open && setDeleteVehicle(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Vehicle</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete vehicle <span className="font-mono font-bold">{deleteVehicle?.registrationNumber}</span>? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="flex gap-3 justify-end">
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
