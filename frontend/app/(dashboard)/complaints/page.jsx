"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, MessageSquare, Clock, AlertCircle, CheckCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { useAuthStore, useDataStore } from "@/lib/store";
const complaintSchema = z.object({
    subject: z.string().min(5, "Subject must be at least 5 characters"),
    description: z.string().min(20, "Description must be at least 20 characters"),
});
function getStatusIcon(status) {
    switch (status) {
        case "open":
            return <AlertCircle className="h-4 w-4"/>;
        case "in-progress":
            return <Clock className="h-4 w-4"/>;
        case "resolved":
            return <CheckCircle className="h-4 w-4"/>;
        default:
            return <AlertCircle className="h-4 w-4"/>;
    }
}
function getStatusBadgeVariant(status) {
    switch (status) {
        case "open":
            return "destructive";
        case "in-progress":
            return "secondary";
        case "resolved":
            return "default";
        default:
            return "secondary";
    }
}
function ComplaintCard({ complaint, onStatusUpdate, onDelete }) {
    const { user } = useAuthStore();
    const isZP = user?.role === "zp";
    return (<Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={getStatusBadgeVariant(complaint.status)} className="gap-1 capitalize">
                {getStatusIcon(complaint.status)}
                {complaint.status.replace("-", " ")}
              </Badge>
              <Badge variant="outline" className="uppercase text-xs">
                {complaint.raisedByRole}
              </Badge>
            </div>
            <h3 className="font-medium text-foreground mb-1">{complaint.subject}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {complaint.description}
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span>By: {complaint.raisedBy}</span>
              <span>Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
              {complaint.updatedAt !== complaint.createdAt && (<span>Updated: {new Date(complaint.updatedAt).toLocaleDateString()}</span>)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isZP && complaint.status !== "resolved" && onStatusUpdate && (<Select value={complaint.status} onValueChange={(value) => onStatusUpdate(complaint.id, value)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>)}
            {onDelete && (<Button variant="ghost" size="icon" className="text-destructive" onClick={() => onDelete(complaint)}>
                <Trash2 className="h-4 w-4"/>
              </Button>)}
          </div>
        </div>
      </CardContent>
    </Card>);
}
export default function ComplaintsPage() {
    const { user } = useAuthStore();
  const { complaints, fetchComplaints, addComplaint, updateComplaintStatus, deleteComplaint } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState("all");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(complaintSchema),
    });

      useEffect(() => {
        fetchComplaints().catch(() => null);
      }, [fetchComplaints]);

    const onSubmit = async (data) => {
        try {
          await new Promise((resolve) => setTimeout(resolve, 500));
          await addComplaint({
            id: `c-${Date.now()}`,
            raisedBy: user?.username || "Unknown",
            raisedByRole: user?.role || "gp",
            subject: data.subject,
            description: data.description,
            status: "open",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          toast.success("Complaint submitted successfully!");
          reset();
          setIsOpen(false);
        }
        catch (error) {
          toast.error(error?.message || "Failed to submit complaint");
        }
    };
      const handleStatusUpdate = async (id, status) => {
        try {
          await updateComplaintStatus(id, status);
          toast.success(`Complaint status updated to "${status}"`);
        }
        catch (error) {
          toast.error(error?.message || "Failed to update complaint status");
        }
    };
    const confirmDelete = async () => {
      if (!deleteTarget) return;
      try {
        await deleteComplaint(deleteTarget.id);
        toast.success("Complaint deleted successfully!");
        setDeleteTarget(null);
      }
      catch (error) {
        toast.error(error?.message || "Failed to delete complaint");
      }
    };
    const filteredComplaints = filter === "all"
        ? complaints
        : complaints.filter((c) => c.status === filter);
    const openCount = complaints.filter((c) => c.status === "open").length;
    const inProgressCount = complaints.filter((c) => c.status === "in-progress").length;
    const resolvedCount = complaints.filter((c) => c.status === "resolved").length;
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Complaints</h1>
          <p className="text-muted-foreground">
            {user?.role === "zp"
            ? "Manage and resolve complaints from all users"
            : "Raise and track your complaints"}
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Raise Complaint
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Raise a Complaint</DialogTitle>
              <DialogDescription>
                Describe your issue and we&apos;ll address it as soon as possible
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="subject">Subject</FieldLabel>
                  <Input id="subject" placeholder="Brief subject of your complaint" {...register("subject")} className="bg-background"/>
                  {errors.subject && (<p className="text-sm text-destructive mt-1">{errors.subject.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea id="description" placeholder="Provide detailed description of your issue..." {...register("description")} className="bg-background min-h-[120px]"/>
                  {errors.description && (<p className="text-sm text-destructive mt-1">{errors.description.message}</p>)}
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Submitting...
                    </>) : ("Submit Complaint")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold">{openCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertCircle className="h-5 w-5 text-destructive"/>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{inProgressCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning"/>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold">{resolvedCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-accent/10">
                <CheckCircle className="h-5 w-5 text-accent"/>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" onValueChange={(v) => setFilter(v)}>
        <TabsList>
          <TabsTrigger value="all">All ({complaints.length})</TabsTrigger>
          <TabsTrigger value="open">Open ({openCount})</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress ({inProgressCount})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({resolvedCount})</TabsTrigger>
        </TabsList>
        <TabsContent value={filter} className="mt-4">
          {filteredComplaints.length === 0 ? (<Card>
              <CardContent className="p-8">
                <Empty icon={MessageSquare} title={filter === "all" ? "No complaints yet" : `No ${filter} complaints`} description={filter === "all"
                ? "Raise a complaint if you have any issues"
                : `There are no complaints with "${filter}" status`}/>
              </CardContent>
            </Card>) : (<div className="space-y-4">
              {filteredComplaints.map((complaint) => (<ComplaintCard key={complaint.id} complaint={complaint} onStatusUpdate={user?.role === "zp" ? handleStatusUpdate : undefined} onDelete={setDeleteTarget}/>))}
            </div>)}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Complaint</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this complaint? This action cannot be undone.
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
    </div>);
}
