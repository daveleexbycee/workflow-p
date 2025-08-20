'use client';

import Link from 'next/link';
import Image from 'next/image';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import { clients, projects } from '@/lib/data';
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
import { useRouter } from 'next/navigation';

export default function Dashboard() {
    const router = useRouter();

    const getClientProjects = (clientId: string) => {
        return projects.filter(p => p.clientId === clientId);
    }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Clients</h2>
          <p className="text-muted-foreground">
            Manage your clients and their projects.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Client
        </Button>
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
              {clients.map((client) => {
                const clientProjects = getClientProjects(client.id);
                return (
                  <TableRow key={client.id}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt="Client avatar"
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={client.avatarUrl}
                        width="64"
                        data-ai-hint="logo"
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
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); router.push(`/dashboard/projects/${clientProjects[0]?.id}`)}}>View Project</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            Delete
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
  );
}
