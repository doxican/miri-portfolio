import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch about a product, service, or dashboard that needs design.",
};

export default function Contact() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 sm:py-20">
      <header className="max-w-3xl space-y-6">
        <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">
          Get in touch
        </h1>
        <p className="text-lg leading-relaxed text-muted">
          Send a short note about the product, service, or dashboard you want
          designed, and where you need help.
        </p>
      </header>

      <div className="mt-12 max-w-3xl space-y-3 border-t border-border pt-8 text-lg text-muted">
        <p>
          <span className="text-foreground">Email:</span>{" "}
          <a
            href="mailto:miriniko@pm.me"
            className="underline underline-offset-4 transition-colors hover:text-foreground"
          >
            miriniko@pm.me
          </a>
        </p>
        <p>
          <span className="text-foreground">LinkedIn:</span>{" "}
          <a
            href="https://www.linkedin.com/in/mirnikolic/"
            className="underline underline-offset-4 transition-colors hover:text-foreground"
          >
            linkedin.com/in/mirnikolic
          </a>
        </p>
      </div>
    </main>
  );
}
