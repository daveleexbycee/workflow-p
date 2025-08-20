
'use client';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import type { Milestone, Material, Project, Client, Comment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChevronLeft,
  PlusCircle,
  Copy,
  FilePen,
  Trash2,
  Share2,
  Save,
  Send,
  MessageSquare,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, updateDoc, arrayUnion, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

const ProjectOverview = ({ project, client }: { project: Project; client: Client }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Overview</CardTitle>
        <CardDescription>
          High-level summary of the project.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Project Progress: {project.progress}%</Label>
          <Progress value={project.progress} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Client</Label>
            <p className="text-sm text-muted-foreground">{client.name}</p>
          </div>
          <div>
            <Label>Status</Label>
            <div><Badge>{project.status}</Badge></div>
          </div>
        </div>
        <div>
          <Label>Description</Label>
          <p className="text-sm text-muted-foreground">{project.description}</p>
        </div>
      </CardContent>
    </Card>
  );
};

const MilestoneManager = ({ milestones }: { milestones: Milestone[] }) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Milestones</CardTitle>
            <CardDescription>Track project milestones and their status.</CardDescription>
          </div>
          <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Milestone</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {milestones.map((milestone) => (
              <TableRow key={milestone.id}>
                <TableCell className="font-medium">{milestone.title}</TableCell>
                <TableCell><Badge variant={milestone.status === 'Completed' ? 'default' : 'secondary'}>{milestone.status}</Badge></TableCell>
                <TableCell>{milestone.startDate}</TableCell>
                <TableCell>{milestone.endDate}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon"><FilePen className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

const MaterialManager = ({ materials }: { materials: Material[] }) => {
  const totalCost = materials.reduce((acc, material) => acc + material.price * material.quantity, 0);
  const chartData = materials.map(m => ({ name: m.name, total: m.price * m.quantity }));
  
  const chartConfig = {
    total: {
      label: 'Total Cost',
      color: 'hsl(var(--primary))',
    },
  } satisfies ChartConfig;
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Materials & Costs</CardTitle>
            <CardDescription>Manage materials and view cost breakdown.</CardDescription>
          </div>
          <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Material</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {materials.map((material) => (
                    <TableRow key={material.id}>
                    <TableCell className="font-medium">{material.name}</TableCell>
                    <TableCell>{material.quantity}</TableCell>
                    <TableCell>${material.price.toLocaleString()}</TableCell>
                    <TableCell className="text-right">${(material.price * material.quantity).toLocaleString()}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
                <TableFooter>
                <TableRow>
                    <TableCell colSpan={3} className="font-bold">Total Cost</TableCell>
                    <TableCell className="text-right font-bold">${totalCost.toLocaleString()}</TableCell>
                </TableRow>
                </TableFooter>
            </Table>
            </div>
            <div>
                <h3 className="text-lg font-semibold mb-4 text-center">Cost Distribution</h3>
                <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                  <BarChart accessibilityLayer data={chartData}>
                    <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                    <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} />
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                  </BarChart>
                </ChartContainer>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};

const CommentManager = ({ project, onProjectUpdate }: { project: Project; onProjectUpdate: (data: Partial<Project>) => void }) => {
    const [newComment, setNewComment] = useState("");
    const { toast } = useToast();

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        const comment: Comment = {
            id: `com-${Date.now()}-${Math.random()}`,
            text: newComment,
            author: 'Admin',
            authorName: 'Project Manager',
            createdAt: new Date().toISOString(),
        };

        try {
            const projectRef = doc(db, 'projects', project.id);
            await updateDoc(projectRef, {
                comments: arrayUnion(comment)
            });
            // onProjectUpdate is handled by the real-time listener now
            setNewComment("");
            toast({ title: 'Comment Added' });
        } catch (error) {
            console.error("Error adding comment:", error);
            toast({ title: 'Error', description: 'Failed to add comment.', variant: 'destructive' });
        }
    };
    
    const sortedComments = useMemo(() => {
        return [...(project.comments || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [project.comments]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Project Comments</CardTitle>
                <CardDescription>View and add comments to keep the client updated.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <form onSubmit={handleAddComment} className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src="https://placehold.co/100x100.png" alt="@admin" />
                            <AvatarFallback>A</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                             <Textarea
                                placeholder="Write an update for the client..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                className="min-h-[60px]"
                            />
                            <Button type="submit" size="sm" disabled={!newComment.trim()}>
                                <Send className="mr-2 h-4 w-4" /> Post Comment
                            </Button>
                        </div>
                    </form>
                    <div className="space-y-4">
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
                                No comments yet.
                            </div>
                         )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

const SharingSettings = ({ project, onProjectUpdate }: { project: Project; onProjectUpdate: (data: Partial<Project>) => void }) => {
  const { toast } = useToast();
  const [isPasswordProtected, setIsPasswordProtected] = useState(project.isPasswordProtected);
  const [password, setPassword] = useState(project.password || '');
  const [shareableLink, setShareableLink] = useState("");
  
  useMemo(() => {
    if (typeof window !== 'undefined') {
        setShareableLink(`${window.location.origin}/projects/${project.id}`);
    }
  }, [project.id]);
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareableLink);
    toast({ title: 'Link Copied!', description: 'The shareable link has been copied to your clipboard.' });
  }

  const handleSaveChanges = async () => {
    try {
        const projectRef = doc(db, 'projects', project.id);
        const updatedData: Partial<Project> = {
            isPasswordProtected,
            password: isPasswordProtected ? password : '',
        };
        await updateDoc(projectRef, updatedData);
        onProjectUpdate(updatedData);
        toast({ title: 'Settings Saved', description: 'Sharing settings have been updated.' });
    } catch (error) {
        console.error("Error saving settings:", error);
        toast({ title: 'Error', description: 'Failed to save sharing settings.', variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sharing Settings</CardTitle>
        <CardDescription>Manage access to the client-facing project page.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center space-x-2">
            <Share2 className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Shareable Link</h3>
        </div>
        <div className="flex items-center gap-2">
            <Input value={shareableLink} readOnly />
            <Button variant="outline" size="icon" onClick={copyToClipboard}><Copy className="h-4 w-4" /></Button>
        </div>

        <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
                <Label htmlFor="password-switch" className="cursor-pointer">Password Protection</Label>
                <p className="text-sm text-muted-foreground">
                    Secure the project link with a password.
                </p>
            </div>
            <Switch
                id="password-switch"
                checked={isPasswordProtected}
                onCheckedChange={setIsPasswordProtected}
            />
        </div>
        
        {isPasswordProtected && (
            <div className="space-y-2">
                <Label htmlFor="project-password">Project Password</Label>
                <Input 
                    id="project-password" 
                    type="password" 
                    placeholder="Enter a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)} 
                />
            </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSaveChanges}>
            <Save className="mr-2 h-4 w-4" /> Save Changes
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [project, setProject] = useState<Project | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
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
        setProject(projectData);

        if (projectData.clientId) {
            if (!client || client.id !== projectData.clientId) {
                const clientDocRef = doc(db, 'clients', projectData.clientId);
                const clientDoc = await getDoc(clientDocRef);
                if (clientDoc.exists()) {
                    setClient({ id: clientDoc.id, ...clientDoc.data() } as Client);
                } else {
                    toast({ title: 'Error', description: 'Associated client not found.', variant: 'destructive' });
                }
            }
        }
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching project data: ", error);
        toast({ title: 'Error', description: 'Failed to fetch project data.', variant: 'destructive' });
        notFound();
    });

    return () => unsubscribe();
}, [projectId, toast, client]);


  const handleProjectUpdate = (data: Partial<Project>) => {
    if(project) {
        setProject({...project, ...data});
    }
  };

  if (isLoading) {
    return (
        <div className="space-y-6 p-8">
             <Skeleton className="h-6 w-40" />
             <div className="space-y-2">
                 <Skeleton className="h-8 w-1/2" />
                 <Skeleton className="h-5 w-1/3" />
             </div>
             <Skeleton className="h-10 w-full" />
             <Card>
                <CardHeader><Skeleton className="h-7 w-48" /></CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </CardContent>
             </Card>
        </div>
    );
  }

  if (!project || !client) {
    return notFound();
  }

  return (
    <div className="space-y-6 p-8">
      <Link
        href={`/dashboard/clients/${project.clientId}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Client Projects
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
        <p className="text-muted-foreground">For {client.name}</p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="materials">Materials & Costs</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="sharing">Sharing</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <ProjectOverview project={project} client={client} />
        </TabsContent>
        <TabsContent value="milestones">
          <MilestoneManager milestones={project.milestones} />
        </TabsContent>
        <TabsContent value="materials">
          <MaterialManager materials={project.materials} />
        </TabsContent>
        <TabsContent value="comments">
            <CommentManager project={project} onProjectUpdate={handleProjectUpdate} />
        </TabsContent>
        <TabsContent value="sharing">
          <SharingSettings project={project} onProjectUpdate={handleProjectUpdate} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
