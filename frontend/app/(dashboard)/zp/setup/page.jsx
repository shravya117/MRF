"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { useDataStore } from "@/lib/store";
const zpSetupSchema = z.object({
    zpName: z.string().min(2, "ZP name must be at least 2 characters"),
    contact: z.string().min(10, "Please enter a valid contact number"),
});
export default function ZPSetupPage() {
    const { zpSetup, setZPSetup } = useDataStore();
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(zpSetupSchema),
        defaultValues: zpSetup ? {
            zpName: zpSetup.zpName,
            contact: zpSetup.contact,
        } : undefined,
    });
    const onSubmit = async (data) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setZPSetup({
            id: `zp-${Date.now()}`,
            zpName: data.zpName,
            contact: data.contact,
            isComplete: true,
            createdAt: new Date().toISOString(),
        });
        toast.success("ZP setup completed successfully!");
    };
    const isLocked = zpSetup?.isComplete;
    return (<div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ZP Setup</h1>
          <p className="text-muted-foreground">
            One-time setup for Zilla Panchayat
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
                The ZP setup has been completed and is now immutable
              </p>
            </div>
          </CardContent>
        </Card>)}

      <Card>
        <CardHeader>
          <CardTitle>Zilla Panchayat Information</CardTitle>
          <CardDescription>
            Enter the basic details of your Zilla Panchayat
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="zpName">ZP Name</FieldLabel>
                <Input id="zpName" placeholder="Enter Zilla Panchayat name" {...register("zpName")} disabled={isLocked} className="bg-background"/>
                {errors.zpName && (<p className="text-sm text-destructive mt-1">{errors.zpName.message}</p>)}
              </Field>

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
