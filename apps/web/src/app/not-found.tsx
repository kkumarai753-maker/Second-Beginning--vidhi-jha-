import Image from "@/components/site/smart-image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-lavender-50 p-6 text-center">
      <div className="flex max-w-md flex-col items-center gap-5">
        <Image src="/brand/sb-mark.svg" alt="" width={120} height={93} unoptimized />
        <h1 className="text-4xl font-semibold text-primary">This page has flown away</h1>
        <p className="text-muted-foreground">The page you’re looking for doesn’t exist. Let’s take you back home.</p>
        <Button asChild size="lg">
          <Link href="/">Go to home page</Link>
        </Button>
      </div>
    </main>
  );
}
