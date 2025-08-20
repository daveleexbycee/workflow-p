
'use client';

import Image from 'next/image';
import { notFound, useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Circle, Construction, Calendar, Image as ImageIcon, LockKeyhole } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Client, Project } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const PasswordProtect = ({ projectId }: { projectId: string }) => {
    const router = useRouter();
    const { toast } = useToast();
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // This is a simplified check. In a real app, you'd want to verify this
        // against a server-side endpoint to avoid exposing the password.
        const projectDocRef = doc(db, 'projects', projectId);
        const projectDoc = await getDoc(projectDocRef);
        if (projectDoc.exists() && projectDoc.data().password === password) {
            // Store a session token to keep the user "logged in" for this project
            try {
              sessionStorage.setItem(`project_${projectId}_token`, 'granted');
              router.refresh(); // Refresh the page to show the content
            } catch (error) {
              console.error("Could not use sessionStorage", error)
              toast({ title: 'Login failed', description: 'Could not save session. Please enable cookies/site data.', variant: 'destructive'})
            }
        } else {
            toast({ title: 'Incorrect Password', description: 'The password you entered is incorrect.', variant: 'destructive'})
        }
        setIsLoading(false);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <LockKeyhole className="mx-auto h-12 w-12 text-muted-foreground" />
                    <CardTitle className="mt-4">Project Locked</CardTitle>
                    <CardDescription>
                        Please enter the password to view this project.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isLoading}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? "Unlocking..." : "Unlock Project"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default function PublicProjectPage() {
    const params = useParams();
    const projectId = params.projectId as string;
    const [project, setProject] = useState<Project | null>(null);
    const [client, setClient] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const fetchProjectData = async () => {
            if (!projectId) return;
            setIsLoading(true);
            try {
                const projectDocRef = doc(db, 'projects', projectId);
                const projectDoc = await getDoc(projectDocRef);

                if (!projectDoc.exists()) {
                    notFound();
                    return;
                }

                const projectData = { id: projectDoc.id, ...projectDoc.data() } as Project;
                setProject(projectData);

                // Check for password protection
                if (projectData.isPasswordProtected) {
                    try {
                        const token = sessionStorage.getItem(`project_${projectData.id}_token`);
                        if (token === 'granted') {
                            setIsAuthorized(true);
                        } else {
                            setIsAuthorized(false);
                        }
                    } catch (error) {
                        console.error("Could not use sessionStorage", error);
                        setIsAuthorized(false);
                    }
                } else {
                    setIsAuthorized(true);
                }

                if (projectData.clientId) {
                    const clientDocRef = doc(db, 'clients', projectData.clientId);
                    const clientDoc = await getDoc(clientDocRef);
                    if (clientDoc.exists()) {
                        setClient({ id: clientDoc.id, ...clientDoc.data() } as Client);
                    } else {
                        throw new Error("Client not found");
                    }
                }
            } catch (error) {
                console.error("Error fetching project data: ", error);
                notFound();
            } finally {
                setIsLoading(false);
            }
        };

        fetchProjectData();
    }, [projectId]);

  if (isLoading) {
    return (
        <div className="min-h-screen bg-muted/40">
            <header className="bg-card border-b p-4 sticky top-0 z-20">
                <div className="container mx-auto flex justify-between items-center">
                    <Logo />
                    <div className="text-right space-y-1">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
            </header>
            <main className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-3/4 mb-2" />
                        <Skeleton className="h-5 w-full" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-4 w-1/4 mb-2" />
                        <Skeleton className="h-4 w-full" />
                    </CardContent>
                </Card>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <Card><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
                        <Card><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
                    </div>
                     <div className="space-y-8">
                        <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
                        <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
                    </div>
                </div>
            </main>
        </div>
    );
  }

  if (!project || !client) {
    return notFound();
  }

  if (project.isPasswordProtected && !isAuthorized) {
    return <PasswordProtect projectId={project.id} />;
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="bg-card border-b p-4 sticky top-0 z-20">
        <div className="container mx-auto flex justify-between items-center">
            <Logo />
            <div className="text-right">
                <p className="font-semibold">{client.name}</p>
                <p className="text-sm text-muted-foreground">{client.projectType}</p>
            </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Project Header */}
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold">{project.title}</CardTitle>
            <CardDescription className="text-base">{project.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <p className="text-sm font-medium text-muted-foreground">Overall Progress</p>
                <p className="text-xl font-bold text-primary">{project.progress}%</p>
              </div>
              <Progress value={project.progress} className="h-4" />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Project Timeline</CardTitle>
                <CardDescription>Key milestones and their completion status.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative pl-6 space-y-8 before:absolute before:inset-y-0 before:w-px before:bg-border before:left-6">
                  {project.milestones.map((milestone) => (
                    <div key={milestone.id} className="relative flex items-start gap-4">
                      <div className="absolute left-0 top-1.5 -translate-x-1/2 z-10">
                        {milestone.status === 'Completed' ? <CheckCircle className="h-6 w-6 text-primary bg-background" /> :
                         milestone.status === 'In Progress' ? <Construction className="h-6 w-6 text-yellow-500 bg-background" /> :
                         <Circle className="h-6 w-6 text-muted-foreground bg-background" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{milestone.title}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{milestone.startDate} - {milestone.endDate}</span>
                        </div>
                        <p>
                          <Badge variant={milestone.status === 'Completed' ? 'default' : 'secondary'} className="mt-2">{milestone.status}</Badge>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Media Gallery */}
            <Card>
                <CardHeader>
                    <CardTitle>Media Gallery</CardTitle>
                    <CardDescription>Photos and videos of the project's progress.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {project.milestones.flatMap(m => m.media).map(media => (
                            <a key={media.id} href={media.url} target="_blank" rel="noopener noreferrer" className="group relative aspect-video block w-full overflow-hidden rounded-lg">
                                <Image src={media.url} alt={media.name} fill className="object-cover transition-transform group-hover:scale-105" data-ai-hint="construction architecture" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ImageIcon className="h-8 w-8 text-white" />
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                                    <p className="text-xs text-white truncate">{media.name}</p>
                                </div>
                            </a>
                        ))}
                         {project.milestones.flatMap(m => m.media).length === 0 && (
                            <p className="text-muted-foreground col-span-full text-center py-8">No media has been uploaded yet.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            {/* Materials List */}
            <Card>
              <CardHeader>
                <CardTitle>Materials</CardTitle>
                <CardDescription>Cost breakdown of materials used.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {project.materials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell className="font-medium">{material.name}</TableCell>
                        <TableCell className="text-right">
                          ${(material.price * material.quantity).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell className="font-bold">Total Cost</TableCell>
                      <TableCell className="text-right font-bold">
                        ${project.materials.reduce((acc, m) => acc + m.price * m.quantity, 0).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </CardContent>
            </Card>

             {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle>Comments</CardTitle>
                <CardDescription>Updates and notes from the project manager.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-semibold">Project Manager</p>
                    <p className="text-sm text-muted-foreground">Exterior cladding is now 60% complete. We are on track to meet the December deadline.</p>
                    <p className="text-xs text-muted-foreground mt-2">2 days ago</p>
                 </div>
                 <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-semibold">Project Manager</p>
                    <p className="text-sm text-muted-foreground">Structural framing has been completed ahead of schedule. Great work by the team!</p>
                    <p className="text-xs text-muted-foreground mt-2">1 month ago</p>
                 </div>
                 <Textarea placeholder="Client comments are read-only." readOnly className="mt-4" />
                 <Button className="w-full" disabled>Submit Comment</Button>
              </CardContent>
            </Card>

          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground border-t bg-card">
        <p>&copy; {new Date().getFullYear()} WorkFlow. All rights reserved.</p>
      </footer>
    </div>
  );
}

    