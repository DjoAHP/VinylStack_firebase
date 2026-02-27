import { useState, useMemo } from "react";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AlbumWithArtist } from "@/hooks/useCollection";

interface Props {
  albums: AlbumWithArtist[];
  loading: boolean;
  onRemove: (userAlbumId: string) => void;
  emptyMessage: string;
}

type ArtistGroup = {
  id: string;
  name: string;
  albums: AlbumWithArtist[];
  thumb: string | null;
};

export function CollectionView({
  albums = [],
  loading,
  onRemove,
  emptyMessage,
}: Props) {
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [fullscreenCover, setFullscreenCover] = useState<string | null>(null);

  // regrouper les albums par artiste
  const artistGroups = useMemo(() => {
    if (!albums) return [];
    const map: Record<string, ArtistGroup> = {};
    albums.forEach((album) => {
      if (!map[album.artist_id]) {
        map[album.artist_id] = {
          id: album.artist_id,
          name: album.artist_name,
          albums: [],
          thumb: null,
        };
      }
      map[album.artist_id].albums.push(album);
      if (!map[album.artist_id].thumb && album.cover_url) {
        map[album.artist_id].thumb = album.cover_url;
      }
    });
    // Tri albums par année
    Object.values(map).forEach((g) =>
      g.albums.sort((a, b) => (a.year || 0) - (b.year || 0)),
    );
    // Tri artistes par ordre alphabétique
    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
  }, [albums]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!albums || albums.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-lg">{emptyMessage}</p>
      </div>
    );
  }

  const selectedGroup = selectedArtist
    ? (artistGroups.find((g) => g.id === selectedArtist) ?? null)
    : null;

  return (
    <>
      {/* fullscreen cover */}
      {fullscreenCover && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm"
          onClick={() => setFullscreenCover(null)}
        >
          <img
            src={fullscreenCover}
            alt="Cover"
            className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-2xl animate-scale-in"
          />
          <Button
            variant="ghost"
            className="absolute top-6 right-6 text-foreground"
            onClick={() => setFullscreenCover(null)}
          >
            <X className="h-8 w-8" />
          </Button>
        </div>
      )}

      {/* vue artistes */}
      {!selectedArtist ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {artistGroups.map((group, i) => (
            <div
              key={group.id}
              onClick={() => setSelectedArtist(group.id)}
              className="glass-card glow-hover p-3 text-left transition-transform hover:scale-[1.02] cursor-pointer animate-fade-in"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="aspect-square rounded-lg overflow-hidden bg-secondary mb-3">
                {group.thumb ? (
                  <img
                    src={group.thumb}
                    alt={group.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground text-3xl font-display">
                    {group.name[0]}
                  </div>
                )}
              </div>
              <p className="font-semibold text-sm text-foreground truncate">
                {group.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {group.albums.length} album{group.albums.length > 1 ? "s" : ""}
              </p>
            </div>
          ))}
        </div>
      ) : (
        // vue albums d'un artiste
        <div>
          <Button
            variant="link"
            className="mb-4 text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            onClick={() => setSelectedArtist(null)}
          >
            ← Tous les artistes
          </Button>

          {selectedGroup && selectedGroup.albums.length > 0 ? (
            <>
              <h2 className="text-2xl font-display font-bold text-primary mb-6">
                {selectedGroup.name}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedGroup.albums.map((album, i) => (
                  <div
                    key={album.id}
                    className="glass-card glow-hover overflow-hidden animate-fade-in"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div
                      className="w-full aspect-square overflow-hidden bg-secondary cursor-pointer"
                      onClick={() =>
                        album.cover_url && setFullscreenCover(album.cover_url)
                      }
                    >
                      {album.cover_url ? (
                        <img
                          src={album.cover_url}
                          alt={album.title}
                          className="h-full w-full object-cover transition-transform hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                          No Cover
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {album.title}
                      </p>
                      {album.year && (
                        <p className="text-xs text-muted-foreground">
                          {album.year}
                        </p>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 text-destructive hover:text-destructive hover:bg-destructive/10 w-full"
                        onClick={() => onRemove(album.user_album_id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        Supprimer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Aucun album pour cet artiste
            </p>
          )}
        </div>
      )}
    </>
  );
}
