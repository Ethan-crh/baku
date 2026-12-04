import BakuLoader from "@/components/BakuLoader";

/**
 * Affiché pendant le chargement d'une page qui n'a pas son propre squelette
 * (les fiches film et série gardent le leur).
 */
export default function Loading() {
  return (
    <main aria-busy="true">
      <BakuLoader />
    </main>
  );
}
