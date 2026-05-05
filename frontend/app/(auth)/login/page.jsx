"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Recycle, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { useAuthStore } from "@/lib/store";
const loginSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});
export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: zodResolver(loginSchema),
    });
    const onSubmit = async (data) => {
        const success = await login(data.username, data.password);
        if (success) {
            const user = useAuthStore.getState().user;
            toast.success("Login successful!");
            // Redirect based on role
            switch (user?.role) {
                case "gp":
                    router.push("/gp");
                    break;
                case "mrf":
                    router.push("/mrf");
                    break;
                case "zp":
                    router.push("/zp");
                    break;
                default:
                    router.push("/");
            }
        }
        else {
            toast.error("Invalid credentials. Try: gp_user, mrf_user, or zp_admin with password123");
        }
    };
    return (<div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-xl bg-primary/10">
              <Recycle className="h-8 w-8 text-primary"/>
            </div>
            <h1 className="text-2xl font-bold text-foreground">WMS</h1>
          </div>
          <p className="text-muted-foreground text-sm">Waste Management System</p>
        </div>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to your account to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="username">Username</FieldLabel>
                  <Input id="username" type="text" placeholder="Enter your username" {...register("username")} className="bg-background"/>
                  {errors.username && (<p className="text-sm text-destructive mt-1">{errors.username.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" {...register("password")} className="bg-background pr-10"/>
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                    </button>
                  </div>
                  {errors.password && (<p className="text-sm text-destructive mt-1">{errors.password.message}</p>)}
                </Field>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Signing in...
                    </>) : ("Sign In")}
                </Button>
              </FieldGroup>
            </form>

            <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border/50">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Demo Credentials:</p>
              <div className="grid gap-1 text-xs text-muted-foreground">
                <p><span className="text-foreground font-mono">gp_user</span> - Grama Panchayat</p>
                <p><span className="text-foreground font-mono">mrf_user</span> - MRF Operator</p>
                <p><span className="text-foreground font-mono">zp_admin</span> - Zilla Panchayat</p>
                <p className="mt-1">Password: <span className="text-foreground font-mono">password123</span></p>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Admin access?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>);
}
