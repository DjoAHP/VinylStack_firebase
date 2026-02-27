import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Disc3, ShoppingCart } from "lucide-react";
import type { DiscogsResult } from "@/hooks/useDiscogsSearch";

interface Props {
  result: DiscogsResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (result: DiscogsResult, status: "owned" | "wishlist") => void;
  adding: boolean;
}

export function AddAlbumDialog({ result, open, onOpenChange, onAdd, adding }: Props) {
  if (!result) return null;

  const parts = result.title.split(" - ");
  const artistName = parts.length > 1 ? parts[0] : "Unknown";
  const albumTitle = parts.length > 1 ? parts.slice(1).join(" - ") : result.title;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border/50 max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-primary">Ajouter l'album</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Où souhaitez-vous ajouter cet album ?
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4 py-2">
          {result.cover_url && (
            <img src={result.cover_url} alt={result.title} className="h-20 w-20 rounded-lg object-cover" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-foreground truncate">{albumTitle}</p>
            <p className="text-sm text-muted-foreground truncate">{artistName}</p>
            {result.year && <p className="text-xs text-muted-foreground">{result.year}</p>}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button
            className="flex-1"
            disabled={adding}
            onClick={() => onAdd(result, "owned")}
          >
            <Disc3 className="h-4 w-4 mr-1.5" />
            Mes Vinyles
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={adding}
            onClick={() => onAdd(result, "wishlist")}
          >
            <ShoppingCart className="h-4 w-4 mr-1.5" />
            À acheter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
