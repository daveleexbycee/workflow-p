import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Check } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <Logo />
          <nav>
            <Button asChild>
              <Link href="/login">Admin Login</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 md:py-28 lg:py-32">
          <div className="container grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">
                Streamline Your Project Management
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                WorkFlow helps you manage client projects, track progress, and
                share updates seamlessly. Focus on the work that matters, not
                the paperwork.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg">
                  <Link href="/login">Get Started</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/projects/proj-001">View Demo Project</Link>
                </Button>
              </div>
            </div>
            <div>
              <Image
                src="https://placehold.co/600x400.png"
                width={600}
                height={400}
                alt="Project Dashboard"
                className="rounded-lg shadow-xl"
                data-ai-hint="dashboard project management"
              />
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28 lg:py-32 bg-muted/40">
            <div className="container">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold">Powerful Features for Project Success</h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        Everything you need to keep your projects on track and your clients informed.
                    </p>
                </div>

                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-6 bg-card border rounded-lg shadow-sm">
                        <h3 className="text-xl font-semibold mb-2">Client Management</h3>
                        <p className="text-muted-foreground">Easily create and manage profiles for all your clients.</p>
                    </div>
                    <div className="p-6 bg-card border rounded-lg shadow-sm">
                        <h3 className="text-xl font-semibold mb-2">Milestone Tracking</h3>
                        <p className="text-muted-foreground">Define and monitor project milestones from start to finish.</p>
                    </div>
                    <div className="p-6 bg-card border rounded-lg shadow-sm">
                        <h3 className="text-xl font-semibold mb-2">Shareable Links</h3>
                        <p className="text-muted-foreground">Share view-only project dashboards with your clients securely.</p>
                    </div>
                </div>
            </div>
        </section>
      </main>

      <footer className="border-t bg-muted/20">
        <div className="container flex flex-col items-center justify-between gap-4 py-6 md:flex-row">
            <Logo />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} WorkFlow. All rights reserved.
            </p>
        </div>
      </footer>
    </div>
  );
}