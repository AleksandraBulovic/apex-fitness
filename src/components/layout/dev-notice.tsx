import { ExampleBadge } from "@/components/ui/example-badge";

export function DevNotice() {
  return (
    <div className="bg-accent px-4 py-2 text-center text-xs font-medium text-white">
      Sajt je u izradi. Podaci označeni sa{" "}
      <ExampleBadge className="border-white! text-white!" /> nisu stvarni i biće
      zamenjeni.
    </div>
  );
}
