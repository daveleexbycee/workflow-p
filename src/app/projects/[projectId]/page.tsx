
'use client';

import Image from 'next/image';
import { notFound, useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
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
import { CheckCircle, Circle, Construction, Calendar, Image as ImageIcon, LockKeyhole, Send, MessageSquare } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { useEffect, useState, useMemo } from 'react';
import { doc, getDoc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Client, Project, Comment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

const PasswordProtect = ({ onPasswordSubmit }: { onPasswordSubmit: (password: string) => Promise<boolean> }) => {
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const success = await onPasswordSubmit(password);
        if (!success) {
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

const PublicComments = ({ project, onCommentAdded }: { project: Project; onCommentAdded: (comment: Comment) => void }) => {
    const [name, setName] = useState('');
    const [commentText, setCommentText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !commentText.trim()) {
            toast({ title: 'Missing Information', description: 'Please enter your name and a comment.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);

        const newComment: Comment = {
            id: `com-${Date.now()}`,
            author: 'Client',
            authorName: name,
            text: commentText,
            createdAt: new Date().toISOString(),
        };

        try {
            const projectRef = doc(db, 'projects', project.id);
            await updateDoc(projectRef, {
                comments: arrayUnion(newComment)
            });
            onCommentAdded(newComment);
            setCommentText('');
            toast({ title: 'Comment Submitted!', description: 'Thank you for your feedback.' });
        } catch (error) {
            console.error("Error adding comment:", error);
            toast({ title: 'Error', description: 'Could not submit your comment.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const sortedComments = useMemo(() => {
        return [...(project.comments || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [project.comments]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Comments & Updates</CardTitle>
                <CardDescription>View updates from the project manager and leave your comments.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {sortedComments.map(comment => (
                        <div key={comment.id} className="flex items-start gap-4">
                             <Avatar className={comment.author === 'Client' ? 'border-2 border-primary' : ''}>
                                <AvatarImage src={`https://placehold.co/100x100.png?text=${comment.authorName.charAt(0)}`} alt={comment.authorName} />
                                <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 p-3 rounded-lg bg-muted/50">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold">{comment.authorName}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="text-sm text-foreground/80 mt-1">{comment.text}</p>
                            </div>
                        </div>
                    ))}
                    {sortedComments.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            <MessageSquare className="mx-auto h-8 w-8 mb-2"/>
                            No comments yet. Be the first to leave one!
                        </div>
                     )}
                </div>
            </CardContent>
            <CardFooter>
                <form onSubmit={handleAddComment} className="w-full space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                         <div className="sm:col-span-1">
                             <Input 
                                placeholder="Your Name" 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                disabled={isSubmitting}
                             />
                         </div>
                         <div className="sm:col-span-2">
                             <Textarea 
                                placeholder="Write a comment..." 
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                disabled={isSubmitting}
                            />
                         </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Submitting...' : 'Submit Comment'}
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
};

export default function PublicProjectPage() {
    const params = useParams();
    const projectId = params.projectId as string;
    const [project, setProject] = useState<Project | null>(null);
    const [client, setClient] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (!projectId) return;

        const projectDocRef = doc(db, 'projects', projectId);

        const unsubscribe = onSnapshot(projectDocRef, async (projectDoc) => {
            if (!projectDoc.exists()) {
                notFound();
                return;
            }

            const projectData = { id: projectDoc.id, ...projectDoc.data() } as Project;
            
            // Fetch client only once
            if (!client) {
                if (projectData.clientId) {
                    const clientDocRef = doc(db, 'clients', projectData.clientId);
                    const clientDoc = await getDoc(clientDocRef);
                    if (clientDoc.exists()) {
                        setClient({ id: clientDoc.id, ...clientDoc.data() } as Client);
                    } else {
                         throw new Error("Client not found");
                    }
                }
            }

            // Check auth status
            let authorized = false;
            if (projectData.isPasswordProtected) {
                try {
                    const token = sessionStorage.getItem(`project_${projectData.id}_token`);
                    if (token === 'granted') {
                        authorized = true;
                    }
                } catch (error) {
                    console.error("Could not use sessionStorage", error);
                    authorized = false;
                }
            } else {
                authorized = true;
            }

            setProject(projectData);
            setIsAuthorized(authorized);
            setIsLoading(false);

        }, (error) => {
            console.error("Error fetching project data: ", error);
            toast({ title: 'Error', description: 'Could not load project data.', variant: 'destructive' });
            notFound();
        });

        return () => unsubscribe();
    }, [projectId, toast, client]);

    const handlePasswordSubmit = async (password: string): Promise<boolean> => {
        if (project && project.password === password) {
            try {
              sessionStorage.setItem(`project_${project.id}_token`, 'granted');
              setIsAuthorized(true);
              return true;
            } catch (error) {
              console.error("Could not use sessionStorage", error)
              toast({ title: 'Login failed', description: 'Could not save session. Please enable cookies/site data.', variant: 'destructive'})
              return false;
            }
        }
        return false;
    };
    
    const handleCommentAdded = (newComment: Comment) => {
        if (project) {
            setProject(prev => ({
                ...prev!,
                comments: [...(prev!.comments || []), newComment]
            }));
        }
    };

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
    return <PasswordProtect onPasswordSubmit={handlePasswordSubmit} />;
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

          <div className="space-y-8 lg:sticky lg:top-24">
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
          </div>
        </div>
        
         {/* Comments Section */}
         <PublicComments project={project} onCommentAdded={handleCommentAdded}/>
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground border-t bg-card">
        <p>&copy; {new Date().getFullYear()} WorkFlow. All rights reserved.</p>
      </footer>
    </div>
  );
}
