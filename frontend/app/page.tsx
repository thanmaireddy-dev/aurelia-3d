import { ApiStatus } from "@/components/ui/api-status";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-plum px-6 text-center text-ivory">
      <h1 className="font-serif text-6xl tracking-[0.2em] text-champagne sm:text-8xl">AURELIA</h1>
      <p className="font-serif text-2xl italic">Beauty, captured in form.</p>
      <ApiStatus />
    </main>
  );
}
