import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SectionPage({ title }: { title: string }) {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <Button variant="secondary" asChild>
        <Link href="/">Сегодня</Link>
      </Button>
      <h1 className="text-page-title">{title}</h1>
    </main>
  );
}
