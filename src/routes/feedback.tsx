import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MessageSquare, Mail } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/feedback")({
  component: FeedbackPage,
});

function FeedbackPage() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const message = formData.get("message") as string;
    
    if (message) {
      const subject = encodeURIComponent("Paan Wala Radio Feedback");
      const body = encodeURIComponent(message);
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=manb35624@gmail.com&su=${subject}&body=${body}`;
      
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
      toast.success("Opening Gmail...");
      e.currentTarget.reset();
    }
  };

  return (
    <main className="min-h-screen bg-background p-6 text-foreground sm:p-12">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to Radio
        </Link>
        <h1 className="mb-4 font-display text-4xl sm:text-5xl">Feedback</h1>
        <p className="mb-8 text-foreground/80">
          Have a song request, found a bug, or just want to say hi? Let us know below.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="message" className="mb-2 block text-sm font-medium text-foreground/90">
              Your Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-foreground placeholder:text-foreground/40 focus:border-leaf focus:outline-none focus:ring-1 focus:ring-leaf"
              placeholder="Suggest a retro song or report an issue..."
            />
          </div>
          
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-sm font-medium text-background transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-auto"
          >
            <MessageSquare className="size-4" />
            Send Feedback
          </button>
        </form>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="flex items-center gap-2 text-sm text-foreground/60">
            <Mail className="size-4" />
            Prefer email? Reach out at <a href="mailto:manb35624@gmail.com" className="text-leaf hover:underline">manb35624@gmail.com</a>
          </p>
        </div>
      </div>
    </main>
  );
}
