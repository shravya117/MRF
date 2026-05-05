"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Map, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty } from "@/components/ui/empty";
import { useDataStore } from "@/lib/store";
const mappingSchema = z.object({
    gpId: z.string().min(1, "Please select a GP"),
    mrfId: z.string().min(1, "Please select an MRF"),
});
// Mock GPs and MRFs for demo
const mockGPs = [
    { id: "gp-001", name: "Village Panchayat A" },
    { id: "gp-002", name: "Village Panchayat B" },
    { id: "gp-003", name: "Village Panchayat C" },
    { id: "gp-004", name: "Village Panchayat D" },
    { id: "gp-005", name: "Village Panchayat E" },
];
const mockMRFs = [
    { id: "mrf-001", name: "MRF Central" },
    { id: "mrf-002", name: "MRF North" },
    { id: "mrf-003", name: "MRF South" },
];
export default function GPMRFMappingPage() {
    const { gpMrfMappings, addGPMRFMapping } = useDataStore();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedGP, setSelectedGP] = useState("");
    const [selectedMRF, setSelectedMRF] = useState("");
    const { handleSubmit, setValue, reset, formState: { isSubmitting }, } = useForm({
        resolver: zodResolver(mappingSchema),
    });
    const onSubmit = async () => {
        if (!selectedGP || !selectedMRF) {
            toast.error("Please select both GP and MRF");
            return;
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        const gp = mockGPs.find((g) => g.id === selectedGP);
        const mrf = mockMRFs.find((m) => m.id === selectedMRF);
        addGPMRFMapping({
            id: `map-${Date.now()}`,
            gpId: selectedGP,
            gpName: gp?.name || "",
            mrfId: selectedMRF,
            mrfName: mrf?.name || "",
            createdAt: new Date().toISOString(),
        });
        toast.success("GP-MRF mapping created successfully!");
        reset();
        setSelectedGP("");
        setSelectedMRF("");
        setIsOpen(false);
    };
    // Get unmapped GPs
    const mappedGPIds = gpMrfMappings.map((m) => m.gpId);
    const unmappedGPs = mockGPs.filter((gp) => !mappedGPIds.includes(gp.id));
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">GP-MRF Mapping</h1>
          <p className="text-muted-foreground">
            Assign each Grama Panchayat to a Material Recovery Facility
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button disabled={unmappedGPs.length === 0}>
              <Plus className="mr-2 h-4 w-4"/>
              Add Mapping
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create GP-MRF Mapping</DialogTitle>
              <DialogDescription>
                Assign a Grama Panchayat to a Material Recovery Facility
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="gpId">Select Grama Panchayat</FieldLabel>
                  <Select value={selectedGP} onValueChange={(value) => {
            setSelectedGP(value);
            setValue("gpId", value);
        }}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select GP"/>
                    </SelectTrigger>
                    <SelectContent>
                      {unmappedGPs.map((gp) => (<SelectItem key={gp.id} value={gp.id}>
                          {gp.name}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                </Field>

                <div className="flex items-center justify-center py-2">
                  <ArrowRight className="h-5 w-5 text-muted-foreground"/>
                </div>

                <Field>
                  <FieldLabel htmlFor="mrfId">Select MRF</FieldLabel>
                  <Select value={selectedMRF} onValueChange={(value) => {
            setSelectedMRF(value);
            setValue("mrfId", value);
        }}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select MRF"/>
                    </SelectTrigger>
                    <SelectContent>
                      {mockMRFs.map((mrf) => (<SelectItem key={mrf.id} value={mrf.id}>
                          {mrf.name}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting || !selectedGP || !selectedMRF}>
                  {isSubmitting ? (<>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                      Creating...
                    </>) : ("Create Mapping")}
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
                <p className="text-sm text-muted-foreground">Total GPs</p>
                <p className="text-2xl font-bold">{mockGPs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Mapped</p>
                <p className="text-2xl font-bold">{gpMrfMappings.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unmapped</p>
                <p className="text-2xl font-bold">{unmappedGPs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Mappings</CardTitle>
          <CardDescription>
            All GP to MRF assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {gpMrfMappings.length === 0 ? (<Empty icon={Map} title="No mappings yet" description="Create your first GP-MRF mapping"/>) : (<Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Grama Panchayat</TableHead>
                  <TableHead className="text-center">
                    <ArrowRight className="h-4 w-4 mx-auto"/>
                  </TableHead>
                  <TableHead>Material Recovery Facility</TableHead>
                  <TableHead>Created On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gpMrfMappings.map((mapping) => (<TableRow key={mapping.id}>
                    <TableCell className="font-medium">{mapping.gpName}</TableCell>
                    <TableCell className="text-center">
                      <ArrowRight className="h-4 w-4 mx-auto text-muted-foreground"/>
                    </TableCell>
                    <TableCell className="font-medium">{mapping.mrfName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(mapping.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>)}
        </CardContent>
      </Card>
    </div>);
}
