// Step 1 placeholder: proves the tokens, fonts and deploy work. The real home page comes in step 5.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-[clamp(36px,7vw,64px)] font-medium leading-[1.05] tracking-[-0.03em]">
        Sri Lanka without the tourist traps.
      </h1>
      <p className="text-[length:var(--text-lead)] text-mute">
        Private trips with your own driver-guide, planned by our local crew, not a call centre. Every price shown before
        you book.
      </p>
      <a
        href="#"
        className="inline-flex min-h-[var(--spacing-tap)] items-center rounded-[var(--radius-pill)] bg-lime px-6 py-3 text-lg font-medium text-ink"
      >
        Plan my trip with Kotiya
      </a>
      <p className="text-[length:var(--text-small)] text-mute">The real website is being built. Sample page.</p>
    </main>
  );
}
