"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Users, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const supervisorSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    contact: z.string().min(10, "Please enter a valid contact number"),
});
export default function SupervisorsPage() {
    const { supervisors, addSupervisor, gpSetup } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(supervisorSchema),
    });
    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        addSupervisor({
            id: `sup-${Date.now()}`,
            name: data.name,
            contact: data.contact,
            gpId: gpSetup?.id || "",
            mrfId: "",
            createdAt: new Date().toISOString(),
        });
        toast.success("Supervisor added successfully!");
        reset();
        setIsOpen(false);
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Supervisor Management</h1>
          <p className="text-muted-foreground">
            Manage supervisors linked to your GP
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Add Supervisor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Supervisor</DialogTitle>
              <DialogDescription>
                Enter the details of the supervisor to add them to your GP
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">Full Name</FieldLabel>
                  <Input id="name" placeholder="Enter supervisor name" {...register("name")} className="bg-background"/>
                  {errors.name && (<p className="text-sm text-destructive mt-1">{errors.name.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="contact">Contact Number</FieldLabel>
                  <Input id="contact" placeholder="Enter contact number" {...register("contact")} className="bg-background"/>
                  {errors.contact && (<p className="text-sm text-destructive mt-1">{errors.contact.message}</p>)}
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Adding...
                    </>) : ("Add Supervisor")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Supervisors</CardTitle>
          <CardDescription>
            List of all supervisors assigned to your Grama Panchayat
          </CardDescription>
        </CardHeader>
        <CardContent>
          {supervisors.length === 0 ? (<Empty icon={Users} title="No supervisors yet" description="Add your first supervisor to get started"/>) : (<Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Added On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {supervisors.map((supervisor) => (<TableRow key={supervisor.id}>
                    <TableCell className="font-medium">{supervisor.name}</TableCell>
                    <TableCell>{supervisor.contact}</TableCell>
                    <TableCell>
                      {new Date(supervisor.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon">
                          <Pencil className="h-4 w-4"/>
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive">
                          <Trash2 className="h-4 w-4"/>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>)}
        </CardContent>
      </Card>
    </div>);
}
