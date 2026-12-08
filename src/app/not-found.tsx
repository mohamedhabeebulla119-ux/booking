import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
      <h2 className="text-4xl font-bold text-neutral-800 mb-2">404 - Page Not Found</h2>
      <p className="text-neutral-500 mb-6">The page or room you are looking for does not exist.</p>
      <Link
        href="/"
        className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
      >
        Return to Home
      </Link>
    </div>
  );
}
