
'use client';

import { useState } from 'react';
import { writeBatch, collection, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { clients as sampleClients, projects as sampleProjects } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SeedPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const handleSeedDatabase = async () => {
    setIsLoading(true);
    setIsSuccess(false);
    try {
      const batch = writeBatch(db);

      // Seed Clients
      const clientsCollection = collection(db, 'clients');
      sampleClients.forEach((client) => {
        const clientDocRef = doc(clientsCollection, client.id);
        batch.set(clientDocRef, client);
      });

      // Seed Projects
      const projectsCollection = collection(db, 'projects');
      sampleProjects.forEach((project) => {
        const projectDocRef = doc(projectsCollection, project.id);
        batch.set(projectDocRef, project);
      });

      await batch.commit();
      
      setIsSuccess(true);
      toast({
        title: 'Database Seeded!',
        description: 'Sample clients and projects have been added to Firestore.',
      });

    } catch (error) {
      console.error("Error seeding database:", error);
      toast({
        title: 'Error',
        description: 'Failed to seed the database. Check the console for details.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Seed Database</CardTitle>
          <CardDescription>
            Populate your Firestore database with sample data. This is a one-time operation that will create the necessary collections ('clients' and 'projects') and fill them with initial documents.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Alert>
                <AlertTitle>Important</AlertTitle>
                <AlertDescription>
                    Running this will overwrite any existing documents with the same IDs in the 'clients' and 'projects' collections.
                </AlertDescription>
            </Alert>
            <Button onClick={handleSeedDatabase} disabled={isLoading || isSuccess} className="w-full">
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Seeding...</>
            ) : isSuccess ? (
              <><Check className="mr-2 h-4 w-4" /> Done!</>
            ) : (
              'Seed Database with Sample Data'
            )}
          </Button>
          {isSuccess && (
            <Alert variant="default" className="bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-400">
                <Check className="h-4 w-4 !text-green-500" />
                <AlertTitle>Success!</AlertTitle>
                <AlertDescription>
                    Your database has been populated. You can now view the clients and projects on the dashboard.
                </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
