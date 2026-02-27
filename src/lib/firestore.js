import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

export async function addAlbum(userId, album, status) {
  await setDoc(doc(db, "users", userId, "albums", album.discogsId.toString()), {
    ...album,
    status, // "owned" ou "wishlist"
    createdAt: serverTimestamp(),
  });
}

export async function getUserAlbums(userId, status) {
  const q = query(
    collection(db, "users", userId, "albums"),
    where("status", "==", status),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data());
}
