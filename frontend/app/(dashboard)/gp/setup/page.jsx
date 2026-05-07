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
const gpSetupSchema = z.object({
    talukId: z.string().min(1, "Please select a taluk"),
    gpName: z.string().min(2, "GP name must be at least 2 characters"),
    households: z.coerce.number().min(1, "Must have at least 1 household"),
    shops: z.coerce.number().min(0, "Cannot be negative"),
    institutions: z.coerce.number().min(0, "Cannot be negative"),
    pdoContact: z.string().min(10, "Please enter a valid contact number"),
});
export default function GPSetupPage() {
    const { user } = useAuthStore();
    const { gpSetup, setGPSetup, updateUser, fetchGPSetup, fetchGPSetupByUser, taluks, fetchTaluks } = useDataStore();
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(gpSetupSchema),
        defaultValues: gpSetup ? {
            talukId: gpSetup.talukId,
            gpName: gpSetup.gpName,
            households: gpSetup.households,
            shops: gpSetup.shops,
            institutions: gpSetup.institutions,
            pdoContact: gpSetup.pdoContact,
        } : undefined,
    });
    const selectedTalukId = watch("talukId");
    const fixedTalukId = user?.role === "gp" ? user?.talukId : null;
    const talukOptions = fixedTalukId ? taluks.filter((t) => t.id === fixedTalukId) : taluks;
    useEffect(() => {
        if (taluks.length === 0) {
            fetchTaluks().catch(() => null);
        }
    }, [taluks.length, fetchTaluks]);
    useEffect(() => {
        if (!gpSetup && user?.role === 'gp') {
            if (user?.gpId) {
                fetchGPSetup(user.gpId).catch(() => null);
            }
            else if (user?.id) {
                fetchGPSetupByUser(user.id).catch(() => null);
            }
        }
    }, [gpSetup, user?.gpId, user?.id, user?.role, fetchGPSetup, fetchGPSetupByUser]);
    useEffect(() => {
        if (gpSetup) {
            setValue("talukId", gpSetup.talukId);
            setValue("gpName", gpSetup.gpName);
            setValue("households", gpSetup.households);
            setValue("shops", gpSetup.shops);
            setValue("institutions", gpSetup.institutions);
            setValue("pdoContact", gpSetup.pdoContact);
        }
        else if (!selectedTalukId && user?.talukId) {
            setValue("talukId", user.talukId);
        }
    }, [gpSetup, user?.talukId, selectedTalukId, setValue]);
    const onSubmit = async (data) => {
        try {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            const taluk = taluks.find((t) => t.id === data.talukId);
            const newSetup = {
                id: user?.gpId || `gp-${Date.now()}`,
                talukId: data.talukId,
                talukName: taluk?.name || "",
                gpName: data.gpName,
                households: data.households,
                shops: data.shops,
                institutions: data.institutions,
                pdoContact: data.pdoContact,
                createdByUserId: user?.id || null,
                isComplete: true,
                createdAt: new Date().toISOString(),
            };
            await setGPSetup(newSetup);
            if (user?.id && !user?.gpId) {
                const updated = await updateUser(user.id, {
                    gpId: newSetup.id,
                    talukId: newSetup.talukId,
                });
                if (updated) {
                    useAuthStore.setState({ user: { ...user, gpId: newSetup.id, talukId: newSetup.talukId } });
                }
            }
            toast.success("GP setup completed successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to save GP setup");
        }
    };
    const isLocked = gpSetup?.isComplete;
    return (<div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">GP Setup</h1>
          <p className="text-muted-foreground">
            One-time setup for your Grama Panchayat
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
                The GP setup has been completed and is now read-only
              </p>
            </div>
          </CardContent>
        </Card>)}

      <Card>
        <CardHeader>
          <CardTitle>Grama Panchayat Information</CardTitle>
          <CardDescription>
            Enter the basic details of your Grama Panchayat
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="talukId">Taluk</FieldLabel>
                  <Select value={selectedTalukId} onValueChange={(value) => setValue("talukId", value)} disabled={isLocked || !!fixedTalukId}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select taluk"/>
                    </SelectTrigger>
                    <SelectContent>
                      {talukOptions.map((taluk) => (<SelectItem key={taluk.id} value={taluk.id}>
                          {taluk.name}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.talukId && (<p className="text-sm text-destructive mt-1">{errors.talukId.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="gpName">GP Name</FieldLabel>
                  <Input id="gpName" placeholder="Enter GP name" {...register("gpName")} disabled={isLocked} className="bg-background"/>
                  {errors.gpName && (<p className="text-sm text-destructive mt-1">{errors.gpName.message}</p>)}
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="households">Households</FieldLabel>
                  <Input id="households" type="number" placeholder="0" {...register("households")} disabled={isLocked} className="bg-background"/>
                  {errors.households && (<p className="text-sm text-destructive mt-1">{errors.households.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="shops">Shops</FieldLabel>
                  <Input id="shops" type="number" placeholder="0" {...register("shops")} disabled={isLocked} className="bg-background"/>
                  {errors.shops && (<p className="text-sm text-destructive mt-1">{errors.shops.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="institutions">Institutions</FieldLabel>
                  <Input id="institutions" type="number" placeholder="0" {...register("institutions")} disabled={isLocked} className="bg-background"/>
                  {errors.institutions && (<p className="text-sm text-destructive mt-1">{errors.institutions.message}</p>)}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="pdoContact">PDO Contact Number</FieldLabel>
                <Input id="pdoContact" placeholder="Enter contact number" {...register("pdoContact")} disabled={isLocked} className="bg-background"/>
                {errors.pdoContact && (<p className="text-sm text-destructive mt-1">{errors.pdoContact.message}</p>)}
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
