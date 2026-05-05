"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { Loader2, Recycle } from "lucide-react";
export default function HomePage() {
    const router = useRouter();
    const { isAuthenticated, user } = useAuthStore();
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
        }
        else {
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
                    router.push("/login");
            }
        }
    }, [isAuthenticated, user, router]);
    return (<div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 rounded-xl bg-primary/10">
          <Recycle className="h-8 w-8 text-primary"/>
        </div>
        <h1 className="text-2xl font-bold text-foreground">WMS</h1>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin"/>
        <span>Redirecting...</span>
      </div>
    </div>);
}
