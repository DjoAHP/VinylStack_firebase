import { useState, useEffect, useCallback } from "react";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import type { DiscogsResult } from "./useDiscogsSearch";

export interface AlbumWithArtist {
  id: string;
  discogs_id: number;
  title: string;
  year: number | null;
  cover_url: string | null;
  artist_name: string;
  artist_id: string;
  user_album_id: string;
  status: string;
}

export function useCollection(status: "owned" | "wishlist") {
  const [albums, setAlbums] = useState<AlbumWithArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // Listen auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    return () => unsub();
  }, []);

  // Fetch albums
  const fetchCollection = useCallback(async () => {
    if (!user) return;

    setLoading(true);

    try {
      const ref = collection(db, "users", user.uid, "albums");

      const q = query(ref, where("status", "==", status));

      const snapshot = await getDocs(q);

      const data: AlbumWithArtist[] = snapshot.docs.map((d) => ({
        id: d.id,
        user_album_id: d.id,   // ← ajouter cette ligne
        ...(d.data() as Omit<AlbumWithArtist, "id" | "user_album_id">),
      }));

      setAlbums(data);
    } catch (err) {
      console.error("Erreur Firestore :", err);
    } finally {
      setLoading(false);
    }
  }, [user, status]);

  useEffect(() => {
    if (user) fetchCollection();
  }, [user, fetchCollection]);

  // Add album
  const addAlbum = useCallback(
    async (result: DiscogsResult, addStatus: "owned" | "wishlist") => {
      if (!user) throw new Error("Utilisateur non connecté");

      const parts = result.title.split(" - ");

      const artist =
        parts.length > 1 ? parts[0].trim() : "Artiste inconnu";

      const title =
        parts.length > 1
          ? parts.slice(1).join(" - ").trim()
          : result.title;

      const albumRef = doc(db, "users", user.uid, "albums", String(result.id));

      await setDoc(albumRef, {
        discogs_id: result.id,
        title,
        artist_name: artist,
        artist_id: artist.toLowerCase().replace(/\s+/g, "-"), // slug simple comme ID
        year: result.year ?? null,
        cover_url: result.cover_url ?? null,
        status: addStatus,
        createdAt: Date.now(),
      });

      await fetchCollection();
    },
    [user, fetchCollection]
  );

  // Remove album
  const removeAlbum = useCallback(
    async (albumId: string) => {
      if (!user) return;

      const ref = doc(
        db,
        "users",
        user.uid,
        "albums",
        albumId
      );

      await deleteDoc(ref);

      await fetchCollection();
    },
    [user, fetchCollection]
  );

  return {
    albums,
    loading,
    addAlbum,
    removeAlbum,
    refetch: fetchCollection,
  };
}