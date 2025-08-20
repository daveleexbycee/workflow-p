import Image from 'next/image';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2" aria-label="WorkFlow Home">
      <Image src="https://placehold.co/24x24.png" alt="WorkFlow Logo" width={24} height={24} data-ai-hint="logo" />
      <span className="text-xl font-bold text-primary">WorkFlow</span>
    </Link>
  );
}
