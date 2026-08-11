import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background p-6 text-foreground sm:p-12">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to Radio
        </Link>
        <h1 className="mb-8 font-display text-4xl sm:text-5xl">Privacy Policy</h1>
        <div className="space-y-4 text-foreground/80">
          <p>
            Your privacy is important to us. This policy outlines how we handle data on Paan Wala Radio.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">1. Data Collection</h2>
          <p>
            We do not collect any personal data or create user accounts. We do not use tracking cookies or third-party analytics tools on this site.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">2. YouTube Integration</h2>
          <p>
            Because our audio is streamed through YouTube, Google may collect usage data, set cookies, or track your interaction with the embedded player in accordance with their own Privacy Policy. We do not have access to this data.
          </p>
          <h2 className="mt-8 text-xl font-semibold text-foreground">3. Local Storage</h2>
          <p>
            We may use local storage in your browser to remember your preferences (such as volume levels or category selections) to enhance your experience. This data never leaves your device.
          </p>
        </div>
      </div>
    </main>
  );
}
