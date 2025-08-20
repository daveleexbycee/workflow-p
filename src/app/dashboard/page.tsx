'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PlusCircle, MoreHorizontal, Search } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');

    const getClientProjects = (clientId: string) => {
        return projects.filter(p => p.clientId === clientId);
    }
    
    const filteredClients = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.projectType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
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
            <Button>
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
