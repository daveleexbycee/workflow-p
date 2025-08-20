'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects, clients } from '@/lib/data';
import type { Milestone, Material, Project } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ProjectOverview = ({ project, client }: { project: Project; client: any }) => {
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
            <p><Badge>{project.status}</Badge></p>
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

const SharingSettings = ({ project }: { project: Project }) => {
  const { toast } = useToast();
  const [isPasswordProtected, setIsPasswordProtected] = useState(project.isPasswordProtected);
  const [shareableLink, setShareableLink] = useState("");
  
  useMemo(() => {
    if (typeof window !== 'undefined') {
        setShareableLink(`${window.location.origin}/projects/${project.id}`)
    }
  }, [project.id]);
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareableLink);
    toast({ title: 'Link Copied!', description: 'The shareable link has been copied to your clipboard.' });
  }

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
                <Label htmlFor="password-switch">Password Protection</Label>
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
                <Input id="project-password" type="password" defaultValue="supersecret" />
            </div>
        )}

        <Button variant="destructive">Revoke Link</Button>
      </CardContent>
    </Card>
  )
}

export default function ProjectPage({ params }: { params: { projectId: string } }) {
  const project = projects.find((p) => p.id === params.projectId);

  if (!project) {
    notFound();
  }

  const client = clients.find((c) => c.id === project.clientId);
  if (!client) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
        <p className="text-muted-foreground">For {client.name}</p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="materials">Materials & Costs</TabsTrigger>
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
        <TabsContent value="sharing">
          <SharingSettings project={project} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
