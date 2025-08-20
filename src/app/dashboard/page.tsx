
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { PlusCircle, MoreHorizontal, Search, Trash2, FilePen, X } from 'lucide-react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, getDoc } from 'firebase/firestore';


import type { Client, Project } from '@/lib/types';
import { db } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const clientFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  projectType: z.string().min(2, "Project type must be at least 2 characters."),
  contact: z.string().email("Please enter a valid email."),
  location: z.string().min(2, "Location must be at least 2 characters."),
  avatarUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
});

type ClientFormValues = z.infer<typeof clientFormSchema>;

const ClientForm = ({ client, onSubmit, onCancel }: { client?: Client, onSubmit: (values: ClientFormValues) => void, onCancel: () => void }) => {
    const form = useForm<ClientFormValues>({
        resolver: zodResolver(clientFormSchema),
        defaultValues: client || { name: "", projectType: "", contact: "", location: "", avatarUrl: "" },
    });
    
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Client Name</FormLabel>
                <FormControl>
                  <Input placeholder="Innovate Corp" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="projectType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Type</FormLabel>
                <FormControl>
                  <Input placeholder="Commercial Building" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="contact"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Email</FormLabel>
                <FormControl>
                  <Input placeholder="contact@innovate.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="New York, USA" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="avatarUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Logo URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://placehold.co/100x100.png" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </Form>
    )
}

const TableSkeleton = () => (
    <TableRow>
        <TableCell className="hidden sm:table-cell">
            <Skeleton className="aspect-square rounded-md h-[64px] w-[64px]" />
        </TableCell>
        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
        <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-10" /></TableCell>
        <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-28" /></TableCell>
        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
    </TableRow>
)

export default function Dashboard() {
    const router = useRouter();
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [clients, setClients] = useState<Client[]>([]);
    const [clientProjectsCount, setClientProjectsCount] = useState<Record<string, number>>({});
    const [isLoading, setIsLoading] = useState(true);

    const [isAddDialogOpen, setAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);

    const fetchClients = async () => {
        setIsLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "clients"));
            const clientsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
            setClients(clientsData);

            // Fetch project counts for each client
            const counts: Record<string, number> = {};
            for (const client of clientsData) {
                const projectsQuery = query(collection(db, 'projects'), where('clientId', '==', client.id));
                const projectsSnapshot = await getDocs(projectsQuery);
                counts[client.id] = projectsSnapshot.size;
            }
            setClientProjectsCount(counts);

        } catch (error) {
            console.error("Error fetching clients:", error);
            toast({ title: "Error", description: "Could not fetch clients.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        fetchClients();
    }, []);
    
    const filteredClients = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.projectType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddClient = async (values: ClientFormValues) => {
        const newClientData = { ...values, avatarUrl: values.avatarUrl || 'https://placehold.co/100x100.png' };
        try {
            await addDoc(collection(db, 'clients'), newClientData);
            setAddDialogOpen(false);
            toast({ title: 'Client Added', description: `${values.name} has been successfully added.` });
            fetchClients(); // Re-fetch to get the latest data
        } catch (error) {
            console.error("Error adding client: ", error);
            toast({ title: "Error", description: "Failed to add client.", variant: "destructive" });
        }
    };

    const handleEditClient = async (values: ClientFormValues) => {
        if (!selectedClient) return;
        const clientRef = doc(db, 'clients', selectedClient.id);
        const updatedData = { ...values, avatarUrl: values.avatarUrl || 'https://placehold.co/100x100.png' };
        try {
            await updateDoc(clientRef, updatedData);
            setEditDialogOpen(false);
            setSelectedClient(null);
            toast({ title: 'Client Updated', description: `${values.name} has been successfully updated.` });
            fetchClients(); // Re-fetch
        } catch (error) {
            console.error("Error updating client: ", error);
            toast({ title: "Error", description: "Failed to update client.", variant: "destructive" });
        }
    };

    const handleDeleteClient = async () => {
        if (!selectedClient) return;
        try {
            await deleteDoc(doc(db, 'clients', selectedClient.id));
            setDeleteDialogOpen(false);
            toast({ title: 'Client Deleted', description: `${selectedClient.name} has been deleted.`, variant: 'destructive' });
            fetchClients(); // Re-fetch
            setSelectedClient(null);
        } catch (error) {
             console.error("Error deleting client: ", error);
            toast({ title: "Error", description: "Failed to delete client.", variant: "destructive" });
        }
    };
    
    const handleRowClick = async (clientId: string) => {
        const projectsQuery = query(collection(db, 'projects'), where('clientId', '==', clientId));
        const projectsSnapshot = await getDocs(projectsQuery);
        if (!projectsSnapshot.empty) {
            const firstProject = projectsSnapshot.docs[0];
            router.push(`/dashboard/projects/${firstProject.id}`);
        } else {
            toast({ title: 'No Projects', description: 'This client does not have any projects yet.' });
        }
    };

    const openEditDialog = (client: Client, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedClient(client);
        setEditDialogOpen(true);
    };

    const openDeleteDialog = (client: Client, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedClient(client);
        setDeleteDialogOpen(true);
    };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Clients</h2>
            <p className="text-muted-foreground">
              Manage your clients and their projects.
            </p>
          </div>
          <div className="flex items-center gap-2">
              <div className="relative md:hidden">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search clients..." 
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button onClick={() => setAddDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Client
              </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Client Overview</CardTitle>
            <CardDescription>A list of all your current clients.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Project Type</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Active Projects
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    Location
                  </TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                    <>
                        <TableSkeleton />
                        <TableSkeleton />
                        <TableSkeleton />
                    </>
                ) : filteredClients.map((client) => (
                    <TableRow key={client.id} onClick={() => handleRowClick(client.id)} className="cursor-pointer">
                      <TableCell className="hidden sm:table-cell">
                        <Image
                          alt="Client logo"
                          className="aspect-square rounded-md object-cover"
                          height="64"
                          src={client.avatarUrl}
                          width="64"
                          data-ai-hint="logo company"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{client.projectType}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {clientProjectsCount[client.id] ?? 0}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {client.location}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleRowClick(client.id);}}>View Projects</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => openEditDialog(client, e)}>
                                <FilePen className="mr-2 h-4 w-4"/> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => openDeleteDialog(client, e)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4"/> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add Client Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>
              Fill in the details below to add a new client.
            </DialogDescription>
          </DialogHeader>
          <ClientForm onSubmit={handleAddClient} onCancel={() => setAddDialogOpen(false)} />
        </DialogContent>
      </Dialog>
      
      {/* Edit Client Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
            <DialogDescription>
              Update the details for {selectedClient?.name}.
            </DialogDescription>
          </DialogHeader>
          {selectedClient && (
            <ClientForm 
                client={selectedClient} 
                onSubmit={handleEditClient} 
                onCancel={() => {
                    setEditDialogOpen(false);
                    setSelectedClient(null);
                }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Client Alert Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the client
                      <span className="font-bold"> {selectedClient?.name}</span> and all associated data.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setSelectedClient(null)}>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteClient} className="bg-destructive hover:bg-destructive/90">
                      Delete
                  </AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
