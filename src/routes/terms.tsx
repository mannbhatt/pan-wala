import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <main className="min-h-screen bg-background p-6 text-foreground sm:p-12">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to Radio
        </Link>
        <h1 className="mb-8 font-display text-4xl sm:text-5xl">Terms of Service</h1>
        <div className="space-y-4 text-foreground/80">
          <p>
            Welcome to Paan Wala Radio. By using our website, you agree to these terms.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">1. Content Streaming</h2>
          <p>
            Paan Wala Radio acts solely as an interface for streaming content hosted on YouTube. We do not host, store, or distribute any of the media played through this service. All audio is streamed directly from YouTube using standard embedded players and APIs.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">2. Copyright & Fair Use</h2>
          <p>
            No copyright infringement is intended. All rights to the music, artwork, and related metadata belong to their respective owners. This project is a non-commercial, hobbyist interface designed to provide a specific aesthetic experience. If you are a copyright owner and wish to have your content removed from our curated playlists, please contact us.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">3. Service Availability</h2>
          <p>
            This service is provided "as is" without any warranties. We reserve the right to modify, suspend, or discontinue the service at any time without notice.
          </p>
        </div>
      </div>
    </main>
  );
}
