import { AppNav } from "@/components/AppNav";
import { CollectionView } from "@/components/CollectionView";
import { useCollection } from "@/hooks/useCollection";
import { toast } from "sonner";

export default function CollectionPage() {
  const { albums, loading, removeAlbum } = useCollection("owned");
    if (!albums) return <p>Chargement...</p>;

  const handleRemove = async (id: string) => {
    try {
      await removeAlbum(id);
      toast.success("Album supprimé");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="container mx-auto px-4 pb-8">
        <h1 className="text-3xl font-display font-bold text-gradient mb-6">
          Mes Vinyles
        </h1>
        <CollectionView
          albums={albums}
          loading={loading}
          onRemove={handleRemove}
          emptyMessage="Aucun vinyle dans votre collection"
        />
      </main>
    </div>
  );
}
