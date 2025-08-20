import Image from 'next/image';
import Link from 'next/link';

export function Logo() {
  const logoSrc = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAF2SURBVHgBvVXbSsNAFFyP+f+TpqxI8V8QfIEg9aIgehJB8FJB8KrgRRBvyn/BTyB4kGgVFBTfCgqCil9U5P7E3CSdSTM72XRgoTObmTP3zJw5Mzfov7H+LgAt4ADkGqY5AWeAA1AAnwE3wFvgr0CqgJPAX2APvIE3wAC4Ag/AFDAT7AlYAj3wBdwB94BB8B64BA3wX2AG3AEnwBfwE3gAPgIz4BdYAjfgC3AD3IEXwDmwB+SAdyBvAKsRzYAhcA1cAAaBFfADnAF3wLdAWIE3wA/wEHgG7oAbcAYMgXvge+APGAI/gA3wDXgGfAU+AXPAf+AMWAOvwe+Av0An2FkYgT5gA9wA94C7gHcCzIHTwDtwD5wFf4H3wD/gP/AD/AEngSfwDhyBfeAXcAU8Ax5B74DTgD/gGjgD/gPvgB8Qk+AycAU8AncDvIE3sAI+gZfAbaC7gKkGbwB3wHowBfO+t/AEnDXgHWiF2gN+gV7xPwE/Ab/v3AXqLO5aMAAAAABJRU5ErkJggg==";

  return (
    <Link href="/dashboard" className="flex items-center gap-2" aria-label="WorkFlow Home">
      <Image src={logoSrc} alt="WorkFlow Logo" width={24} height={24} />
      <span className="text-xl font-bold text-primary">WorkFlow</span>
    </Link>
  );
}
