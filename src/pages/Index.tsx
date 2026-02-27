import { useState, useCallback } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppNav } from "@/components/AppNav";
import { AddAlbumDialog } from "@/components/AddAlbumDialog";
import { useDiscogsSearch, type DiscogsResult } from "@/hooks/useDiscogsSearch";
import { useCollection } from "@/hooks/useCollection";
import { toast } from "sonner";

let debounceTimer: ReturnType<typeof setTimeout>;

export default function Index() {
  const { results, loading, search, setResults } = useDiscogsSearch();
  const { addAlbum } = useCollection("owned");
  const [query, setQuery] = useState("");
  const [selectedResult, setSelectedResult] = useState<DiscogsResult | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => search(value), 400);
  }, [search]);

  const handleAdd = async (result: DiscogsResult, status: "owned" | "wishlist") => {
    setAdding(true);
    try {
      await addAlbum(result, status);
      toast.success(`Album ajouté à ${status === "owned" ? "Mes Vinyles" : "À acheter"} !`);
      setDialogOpen(false);
      setSelectedResult(null);
      setQuery("");
      setResults([]);
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'ajout");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="min-h-screen">
      <AppNav />
      <main className="container mx-auto px-4 pb-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-gradient text-center mb-2">
            Rechercher un vinyle
          </h1>
          <p className="text-center text-muted-foreground mb-8">
            Trouvez et ajoutez des vinyles à votre collection
          </p>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Artiste, album, titre..."
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>

          {loading && (
            <div className="flex justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="space-y-2">
              {results.map((r, i) => {
                const parts = r.title.split(" - ");
                const artist = parts.length > 1 ? parts[0] : "Unknown";
                const title = parts.length > 1 ? parts.slice(1).join(" - ") : r.title;

                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      setSelectedResult(r);
                      setDialogOpen(true);
                    }}
                    className="w-full glass-card glow-hover flex items-center gap-4 p-3 text-left transition-transform hover:scale-[1.01] animate-fade-in cursor-pointer"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <div className="h-14 w-14 flex-shrink-0 rounded-lg overflow-hidden bg-secondary">
                      {r.thumb || r.cover_url ? (
                        <img
                          src={r.thumb || r.cover_url!}
                          alt={r.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs">
                          N/A
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground truncate">
                        {title}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {artist}
                      </p>
                    </div>
                    {r.year && (
                      <span className="text-xs text-muted-foreground shrink-0">
                        {r.year}
                      </span>
                    )}
                    <Button
                      size="sm"
                      className="shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedResult(r);
                        setDialogOpen(true);
                      }}
                    >
                      Ajouter
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && query.length >= 2 && results.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Aucun résultat trouvé</p>
          )}
        </div>
      </main>

      <AddAlbumDialog
        result={selectedResult}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={handleAdd}
        adding={adding}
      />
    </div>
  );
}
