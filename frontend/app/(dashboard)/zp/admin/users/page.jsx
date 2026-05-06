"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Users, Trash2 } from "lucide-react";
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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useDataStore } from "@/lib/store";
const userSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["gp", "mrf"]),
    talukId: z.string().min(1, "Please select a taluk"),
});
function getRoleBadgeVariant(role) {
    switch (role) {
        case "gp":
            return "default";
        case "mrf":
            return "secondary";
        case "zp":
            return "outline";
        default:
            return "secondary";
    }
}
export default function UserManagementPage() {
    const { users, createUser, deleteUser, fetchUsers, fetchTaluks, taluks } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(userSchema),
        defaultValues: {
            role: "gp",
        },
    });
    const onSubmit = async (data) => {
        const result = await createUser({
            username: data.username,
            password: data.password,
            role: data.role,
            assignedTo: {
                talukId: data.talukId,
            },
        });
        if (result) {
            toast.success("User created successfully!");
            reset();
            setIsOpen(false);
        }
        else {
            toast.error("Failed to create user");
        }
    };
    useEffect(() => {
        fetchUsers().catch(() => null);
        if (taluks.length === 0) {
            fetchTaluks().catch(() => null);
        }
    }, [fetchTaluks, fetchUsers, taluks.length]);
    const handleDelete = async (id, username) => {
        const success = await deleteUser(id);
        if (success) {
            toast.success(`User "${username}" deleted successfully`);
        }
        else {
            toast.error("Failed to delete user");
        }
    };
    const gpUsers = users.filter((u) => u.role === "gp");
    const mrfUsers = users.filter((u) => u.role === "mrf");
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">
            Create and manage GP and MRF user accounts
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4"/>
              Create User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
              <DialogDescription>
                Create a new GP or MRF user account
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="role">User Role</FieldLabel>
                  <Select defaultValue="gp" onValueChange={(value) => setValue("role", value)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select role"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gp">Grama Panchayat (GP)</SelectItem>
                      <SelectItem value="mrf">MRF Operator</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="talukId">Assign to Taluk</FieldLabel>
                  <Select onValueChange={(value) => setValue("talukId", value)}>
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
                  <FieldLabel htmlFor="username">Username</FieldLabel>
                  <Input id="username" placeholder="Enter username" {...register("username")} className="bg-background"/>
                  {errors.username && (<p className="text-sm text-destructive mt-1">{errors.username.message}</p>)}
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input id="password" type="password" placeholder="Enter password" {...register("password")} className="bg-background"/>
                  {errors.password && (<p className="text-sm text-destructive mt-1">{errors.password.message}</p>)}
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Creating...
                    </>) : ("Create User")}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">GP Users</p>
                <p className="text-2xl font-bold">{gpUsers.length}</p>
              </div>
              <Badge variant="default">GP</Badge>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">MRF Users</p>
                <p className="text-2xl font-bold">{mrfUsers.length}</p>
              </div>
              <Badge variant="secondary">MRF</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            List of all GP and MRF user accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (<Empty icon={Users} title="No users yet" description="Create your first user account"/>) : (<Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Taluk</TableHead>
                  <TableHead>Created On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                const taluk = taluks.find((t) => t.id === user.talukId);
                return (<TableRow key={user.id}>
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)} className="uppercase">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>{taluk?.name || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4"/>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete User</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete the user &quot;{user.username}&quot;? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(user.id, user.username)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>);
            })}
              </TableBody>
            </Table>)}
        </CardContent>
      </Card>
    </div>);
}
