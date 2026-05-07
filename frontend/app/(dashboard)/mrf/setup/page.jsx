"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuthStore, useDataStore } from "@/lib/store";
const mrfSetupSchema = z.object({
    talukId: z.string().min(1, "Please select a taluk"),
    mrfName: z.string().min(2, "MRF name must be at least 2 characters"),
    operatorName: z.string().min(2, "Operator name must be at least 2 characters"),
    manpower: z.coerce.number().min(1, "Must have at least 1 worker"),
    contact: z.string().min(10, "Please enter a valid contact number"),
});
export default function MRFSetupPage() {
    const { user } = useAuthStore();
    const { mrfSetup, setMRFSetup, fetchMRFSetupByUser, taluks, fetchTaluks, zpSetup } = useDataStore();
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(mrfSetupSchema),
        defaultValues: mrfSetup ? {
            talukId: mrfSetup.talukId,
            mrfName: mrfSetup.mrfName,
            operatorName: mrfSetup.operatorName,
            manpower: mrfSetup.manpower,
            contact: mrfSetup.contact,
        } : undefined,
    });
    const selectedTalukId = watch("talukId");
    
    // Fetch MRF setup on mount if user exists
    useEffect(() => {
        if (user?.id && !mrfSetup) {
            fetchMRFSetupByUser(user.id).catch(() => null);
        }
    }, [user?.id, mrfSetup, fetchMRFSetupByUser]);
    
    useEffect(() => {
        if (taluks.length === 0) {
            fetchTaluks().catch(() => null);
        }
    }, [taluks.length, fetchTaluks]);
    useEffect(() => {
        if (mrfSetup) {
            setValue("talukId", mrfSetup.talukId);
            setValue("mrfName", mrfSetup.mrfName);
            setValue("operatorName", mrfSetup.operatorName);
            setValue("manpower", mrfSetup.manpower);
            setValue("contact", mrfSetup.contact);
        }
        else if (!selectedTalukId && user?.talukId) {
            setValue("talukId", user.talukId);
        }
    }, [mrfSetup, user?.talukId, selectedTalukId, setValue]);
    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const selectedTaluk = taluks.find((t) => t.id === data.talukId);
        console.log("Available taluks:", taluks);
        console.log("Selected taluk ID:", data.talukId);
        console.log("Found taluk:", selectedTaluk);
        if (!selectedTaluk) {
            toast.error(`Taluk with ID "${data.talukId}" not found in database`);
            return;
        }
        const mrfSetupData = {
            id: mrfSetup?.id || `mrf-${Date.now()}`,
            userId: user?.id,
            talukId: data.talukId,
            zpId: zpSetup?.id || null,
            mrfName: data.mrfName,
            operatorName: data.operatorName,
            manpower: data.manpower,
            contact: data.contact,
            isComplete: true,
            createdAt: mrfSetup?.createdAt || new Date().toISOString(),
        };
        console.log("Submitting MRF setup:", mrfSetupData);
        const success = await setMRFSetup(mrfSetupData);
        if (success) {
            toast.success("MRF setup completed successfully!");
        } else {
            toast.error("Failed to save MRF setup to database. Check console for details.");
        }
    };
    const isLocked = mrfSetup?.isComplete;
    return (<div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">MRF Setup</h1>
          <p className="text-muted-foreground">
            One-time setup for your Material Recovery Facility
          </p>
        </div>
        {isLocked && (<Badge variant="secondary" className="gap-1">
            <Lock className="h-3 w-3"/>
            Locked
          </Badge>)}
      </div>

      {isLocked && (<Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center gap-3 p-4">
            <CheckCircle2 className="h-5 w-5 text-primary"/>
            <div>
              <p className="font-medium text-primary">Setup Complete</p>
              <p className="text-sm text-muted-foreground">
                The MRF setup has been completed and is now read-only. Your facility details are saved and immutable.
              </p>
            </div>
          </CardContent>
        </Card>)}

      <Card>
        <CardHeader>
          <CardTitle>MRF Information</CardTitle>
          <CardDescription>
            {isLocked 
              ? "View your Material Recovery Facility details"
              : "Enter the basic details of your Material Recovery Facility"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="talukId">Taluk</FieldLabel>
                  <Select value={selectedTalukId} onValueChange={(value) => setValue("talukId", value)} disabled={isLocked}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select taluk"/>
                    </SelectTrigger>
                    <SelectContent>
                      {taluks.map((taluk) => (<SelectItem key={taluk.id} value={taluk.id}>
                          {taluk.name}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.talukId && (<p className="text-sm text-destructive mt-1">{errors.talukId.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="mrfName">MRF Name</FieldLabel>
                  <Input id="mrfName" placeholder="Enter MRF name" {...register("mrfName")} disabled={isLocked} className="bg-background"/>
                  {errors.mrfName && (<p className="text-sm text-destructive mt-1">{errors.mrfName.message}</p>)}
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="operatorName">Operator Name</FieldLabel>
                  <Input id="operatorName" placeholder="Enter operator name" {...register("operatorName")} disabled={isLocked} className="bg-background"/>
                  {errors.operatorName && (<p className="text-sm text-destructive mt-1">{errors.operatorName.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="manpower">Manpower (Workers)</FieldLabel>
                  <Input id="manpower" type="number" placeholder="0" {...register("manpower")} disabled={isLocked} className="bg-background"/>
                  {errors.manpower && (<p className="text-sm text-destructive mt-1">{errors.manpower.message}</p>)}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="contact">Contact Number</FieldLabel>
                <Input id="contact" placeholder="Enter contact number" {...register("contact")} disabled={isLocked} className="bg-background"/>
                {errors.contact && (<p className="text-sm text-destructive mt-1">{errors.contact.message}</p>)}
              </Field>

              {!isLocked && (<Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Saving...
                    </>) : ("Complete Setup")}
                </Button>)}
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>);
}
