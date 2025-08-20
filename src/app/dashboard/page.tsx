
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { PlusCircle, MoreHorizontal, Search, Trash2, FilePen, X } from 'lucide-react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { clients as initialClients, projects } from '@/lib/data';
import type { Client } from '@/lib/types';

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

export default function Dashboard() {
    const router = useRouter();
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [clients, setClients] = useState<Client[]>(initialClients);

    const [isAddDialogOpen, setAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);

    const getClientProjects = (clientId: string) => {
        return projects.filter(p => p.clientId === clientId);
    }
    
    const filteredClients = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.projectType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddClient = (values: ClientFormValues) => {
        const newClient: Client = {
            id: `client-${Date.now()}`,
            ...values,
            avatarUrl: values.avatarUrl || 'https://placehold.co/100x100.png',
        };
        setClients(prev => [...prev, newClient]);
        setAddDialogOpen(false);
        toast({ title: 'Client Added', description: `${newClient.name} has been successfully added.` });
    };

    const handleEditClient = (values: ClientFormValues) => {
        if (!selectedClient) return;
        const updatedClient: Client = {
            ...selectedClient,
            ...values,
            avatarUrl: values.avatarUrl || 'https://placehold.co/100x100.png',
        };
        setClients(prev => prev.map(c => c.id === selectedClient.id ? updatedClient : c));
        setEditDialogOpen(false);
        setSelectedClient(null);
        toast({ title: 'Client Updated', description: `${updatedClient.name} has been successfully updated.` });
    };

    const handleDeleteClient = () => {
        if (!selectedClient) return;
        setClients(prev => prev.filter(c => c.id !== selectedClient.id));
        setDeleteDialogOpen(false);
        toast({ title: 'Client Deleted', description: `${selectedClient.name} has been deleted.`, variant: 'destructive' });
        setSelectedClient(null);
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
                {filteredClients.map((client) => {
                  const clientProjects = getClientProjects(client.id);
                  return (
                    <TableRow key={client.id} onClick={() => clientProjects[0] && router.push(`/dashboard/projects/${clientProjects[0]?.id}`)} className="cursor-pointer">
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
                        {clientProjects.length}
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
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); if (clientProjects[0]) router.push(`/dashboard/projects/${clientProjects[0]?.id}`)}}>View Project</DropdownMenuItem>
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
                  );
                })}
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

    