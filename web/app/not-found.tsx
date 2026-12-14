import { Link, solidButton } from "@/components/link";

export default function NotFound() {
  return (
    <div className="wrap py-28 md:py-48">
      <h1 className="text-display">Esta página não existe</h1>
      <p className="mt-6 text-lg text-muted">O endereço pode ter mudado.</p>
      <Link href="/" className={`${solidButton} mt-10`}>
        Home
      </Link>
    </div>
  );
}
