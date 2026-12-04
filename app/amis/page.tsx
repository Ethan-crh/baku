import type { Metadata } from "next";
import FriendsView from "@/components/FriendsView";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Mes amis" };

export default function AmisPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-20">
      <PageHeader eyebrow="Entre amis" title="Mes amis">
        Ajoute tes amis pour voir, sur chaque fiche, ce qu&apos;ils regardent
        et la note qu&apos;ils ont donnée.
      </PageHeader>
      <FriendsView />
    </main>
  );
}
