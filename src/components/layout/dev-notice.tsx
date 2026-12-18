import { ExampleBadge } from "@/components/ui/example-badge";

/** Preview-only bar. Quiet but visible; turned off with siteConfig.showDevNotice before launch. */
export function DevNotice() {
  return (
    <div className="border-b border-foreground/10 bg-surface px-4 py-2 text-center text-[0.6875rem] tracking-wide text-foreground/75">
      <span aria-hidden="true" className="mr-2 inline-block size-1.5 bg-accent align-middle" />
      Sajt je u izradi. Podaci označeni sa <ExampleBadge /> nisu stvarni i biće zamenjeni.
    </div>
  );
}
