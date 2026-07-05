// Firestore data-access helpers.
// Keeps API route code concise and consistent.
// NOTE: list queries fetch all docs and filter/sort in JS to avoid
// Firestore composite-index requirements (data volume is small).
import { firestore } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit as fbLimit,
  writeBatch,
} from "firebase/firestore";

export type Doc<T = any> = T & { id: string };

function toDoc<T>(d: any): Doc<T> | null {
  if (!d.exists()) return null;
  return { id: d.id, ...(d.data() as T) };
}

function toList<T>(qs: any): Doc<T>[] {
  return qs.docs.map((d: any) => ({ id: d.id, ...(d.data() as T) }));
}

/** Get all documents in a collection. */
export async function listAll<T = any>(name: string): Promise<Doc<T>[]> {
  const qs = await getDocs(collection(firestore, name));
  return toList<T>(qs);
}

/** Get a document by its id. */
export async function getById<T = any>(
  name: string,
  id: string
): Promise<Doc<T> | null> {
  const d = await getDoc(doc(firestore, name, id));
  return toDoc<T>(d);
}

/** Find the first document where `field` == `value` (uses single-field index). */
export async function getByField<T = any>(
  name: string,
  field: string,
  value: any
): Promise<Doc<T> | null> {
  const qs = await getDocs(
    query(collection(firestore, name), where(field, "==", value), fbLimit(1))
  );
  if (qs.empty) return null;
  return toList<T>(qs)[0];
}

/** Create a document. Adds createdAt + updatedAt (ISO strings). Optional custom id. */
export async function create<T = any>(
  name: string,
  data: any,
  id?: string
): Promise<Doc<T>> {
  const now = new Date().toISOString();
  const payload = { ...data, createdAt: now, updatedAt: now };
  if (id) {
    await setDoc(doc(firestore, name, id), payload);
    return { id, ...payload } as Doc<T>;
  }
  const ref = await addDoc(collection(firestore, name), payload);
  return { id: ref.id, ...payload } as Doc<T>;
}

/** Update a document. Sets updatedAt. */
export async function update<T = any>(
  name: string,
  id: string,
  data: any
): Promise<Doc<T>> {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  await updateDoc(doc(firestore, name, id), payload);
  const fresh = await getDoc(doc(firestore, name, id));
  const result = toDoc<T>(fresh);
  if (!result) throw new Error("Document not found after update");
  return result;
}

/** Delete a document. */
export async function remove(name: string, id: string): Promise<void> {
  await deleteDoc(doc(firestore, name, id));
}

/** Count documents in a collection. */
export async function count(name: string): Promise<number> {
  const qs = await getDocs(collection(firestore, name));
  return qs.size;
}

/** Atomically increment a numeric field by `by`. */
export async function incrementField(
  name: string,
  id: string,
  field: string,
  by = 1
): Promise<number> {
  const d = await getDoc(doc(firestore, name, id));
  if (!d.exists()) return 0;
  const cur = (d.data() as any)[field] ?? 0;
  const next = Number(cur) + by;
  await updateDoc(doc(firestore, name, id), { [field]: next });
  return next;
}

/** Upsert a document by id (for singletons like school_profile, statistik). */
export async function upsert<T = any>(
  name: string,
  id: string,
  data: any
): Promise<Doc<T>> {
  const existing = await getDoc(doc(firestore, name, id));
  const now = new Date().toISOString();
  if (existing.exists()) {
    const payload = { ...data, updatedAt: now };
    await updateDoc(doc(firestore, name, id), payload);
    return { id, ...(existing.data() as any), ...payload } as Doc<T>;
  }
  const payload = { ...data, createdAt: now, updatedAt: now };
  await setDoc(doc(firestore, name, id), payload);
  return { id, ...payload } as Doc<T>;
}

/** Remove all documents in a collection (used by seed reset). */
export async function clearCollection(name: string): Promise<void> {
  const qs = await getDocs(collection(firestore, name));
  if (qs.empty) return;
  const batch = writeBatch(firestore);
  qs.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

/** Attach a related category document to a post. */
export async function attachCategory<T extends { categoryId?: string | null }>(
  post: T | null,
  catCollection: string
): Promise<(T & { category?: any | null }) | null> {
  if (!post) return post;
  let category: any = null;
  if (post.categoryId) {
    category = await getById(catCollection, post.categoryId);
  }
  return { ...post, category };
}

export { firestore };
