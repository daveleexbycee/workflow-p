
'use client';

import { useState, useEffect } from 'react';
import { useRouter, notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { collection, getDoc, doc, query, where, getDocs, addDoc } from 'firebase/firestore';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { Client, Project } from '@/lib/types';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, ChevronLeft, ArrowRight } from 'lucide-react';


const projectFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().min(10, "Description must be at least 10 characters long."),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

const ProjectForm = ({ onSubmit, onCancel }: { onSubmit: (values: ProjectFormValues) => void, onCancel: () => void }) => {
    const form = useForm<ProjectFormValues>({
        resolver: zodResolver(projectFormSchema),
        defaultValues: { title: "", description: "" },
    });
    
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Downtown Office Tower" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="A 40-story office building..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
            <Button type="submit">Create Project</Button>
          </DialogFooter>
        </form>
      </Form>
    )
}

export default function ClientProjectsPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const clientId = params.clientId as string;

  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddProjectDialogOpen, setAddProjectDialogOpen] = useState(false);

  useEffect(() => {
    const fetchClientAndProjects = async () => {
        if (!clientId) return;
        setIsLoading(true);
        try {
          // Fetch client details
          const clientDocRef = doc(db, 'clients', clientId);
          const clientDoc = await getDoc(clientDocRef);
          if (!clientDoc.exists()) {
            notFound();
            return;
          }
          setClient({ id: clientDoc.id, ...clientDoc.data() } as Client);
    
          // Fetch projects for the client
          const projectsQuery = query(collection(db, 'projects'), where('clientId', '==', clientId));
          const projectsSnapshot = await getDocs(projectsQuery);
          const projectsData = projectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
          setProjects(projectsData);
        } catch (error) {
          console.error("Error fetching data:", error);
          toast({ title: "Error", description: "Could not fetch client data.", variant: "destructive" });
          notFound();
        } finally {
          setIsLoading(false);
        }
      };
    
    fetchClientAndProjects();
  }, [clientId, toast]);
  
  const handleAddProject = async (values: ProjectFormValues) => {
    if (!clientId) return;
    
    const newProjectData: Omit<Project, 'id'> = {
        ...values,
        clientId: clientId,
        status: 'Planning',
        progress: 0,
        materials: [],
        milestones: [],
        comments: [],
        isPasswordProtected: false,
    };

    try {
        const docRef = await addDoc(collection(db, 'projects'), newProjectData);
        setAddProjectDialogOpen(false);
        toast({ title: 'Project Created', description: `${values.title} has been successfully created.` });
        // Navigate to the new project's page
        router.push(`/dashboard/projects/${docRef.id}`);
    } catch (error) {
        console.error("Error adding project: ", error);
        toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
    }
};

  if (isLoading) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-10 w-1/2" />
            <div className="flex items-center justify-between">
                <Skeleton className="h-7 w-32" />
                <Skeleton className="h-10 w-32" />
            </div>
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-32 w-full" />
                </CardContent>
            </Card>
        </div>
    );
  }

  if (!client) {
    return notFound();
  }

  return (
    <>
      <div className="space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Clients
        </Link>
        
        <div>
            <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
            <p className="text-muted-foreground">{client.projectType} &middot; {client.location}</p>
        </div>

        <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
            <Button onClick={() => setAddProjectDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Project
            </Button>
        </div>

        {projects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map(project => (
                    <Card key={project.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle>{project.title}</CardTitle>
                            <CardDescription className="line-clamp-2">{project.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                             <Badge>{project.status}</Badge>
                             <div className="mt-4">
                                <p className="text-sm text-muted-foreground">Progress</p>
                                <p className="text-lg font-bold">{project.progress}%</p>
                             </div>
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full">
                                <Link href={`/dashboard/projects/${project.id}`}>
                                    View Project <ArrowRight className="ml-2 h-4 w-4"/>
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        ) : (
            <Card className="flex flex-col items-center justify-center py-16">
                 <CardContent className="text-center">
                    <h3 className="text-xl font-semibold">No Projects Yet</h3>
                    <p className="text-muted-foreground mt-2 mb-6">Get started by adding the first project for this client.</p>
                    <Button onClick={() => setAddProjectDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Project
                    </Button>
                 </CardContent>
            </Card>
        )}
      </div>

      <Dialog open={isAddProjectDialogOpen} onOpenChange={setAddProjectDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Add New Project</DialogTitle>
            <DialogDescription>
              Fill in the details for the new project for {client.name}.
            </DialogDescription>
          </DialogHeader>
          <ProjectForm onSubmit={handleAddProject} onCancel={() => setAddProjectDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
