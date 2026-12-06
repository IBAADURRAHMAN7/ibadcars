import {
  collection, doc, onSnapshot, orderBy, query, setDoc, updateDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { db, storage, isFirebaseConfigured } from './firebase';
import { demoCars } from './demoCars';

const toMillis = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : Date.now());

function normalize(snap) {
  const d = snap.data({ serverTimestamps: 'estimate' });
  return { ...d, id: snap.id, createdAt: toMillis(d.createdAt), updatedAt: toMillis(d.updatedAt) };
}

export function subscribeCars(onData, onError) {
  if (!isFirebaseConfigured) {
    onData(demoCars);
    return () => {};
  }
  const q = query(collection(db, 'cars'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => onData(snap.docs.map(normalize)), onError);
}

// Ids are generated up front so photos can be uploaded under cars/{id}/ before the car is saved.
export const newCarId = () =>
  isFirebaseConfigured ? doc(collection(db, 'cars')).id : `local-${Math.random().toString(36).slice(2, 10)}`;

export function cleanCar(data) {
  const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
  return {
    make: data.make.trim(),
    model: data.model.trim(),
    variant: (data.variant || '').trim(),
    year: parseInt(data.year, 10),
    price: num(data.price),
    currency: data.currency || 'PKR',
    negotiable: Boolean(data.negotiable),
    mileage: num(data.mileage),
    fuel: data.fuel || '',
    transmission: data.transmission || '',
    engineCC: num(data.engineCC),
    bodyType: data.bodyType || '',
    color: (data.color || '').trim(),
    assembly: data.assembly || '',
    condition: data.condition || 'Used',
    city: (data.city || '').trim(),
    country: (data.country || '').trim(),
    registeredIn: (data.registeredIn || '').trim(),
    status: data.status || 'available',
    featured: Boolean(data.featured),
    features: data.features || [],
    description: (data.description || '').trim(),
    images: (data.images || []).map(({ url, path }) => ({ url, path })),
  };
}

export async function saveCar(id, data, { isNew, uid }) {
  const clean = cleanCar(data);
  const ref_ = doc(db, 'cars', id);
  if (isNew) {
    await setDoc(ref_, { ...clean, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), createdBy: uid || null });
  } else {
    await updateDoc(ref_, { ...clean, updatedAt: serverTimestamp() });
  }
}

export const updateCarFields = (id, fields) =>
  updateDoc(doc(db, 'cars', id), { ...fields, updatedAt: serverTimestamp() });

export async function deleteCar(car) {
  await Promise.allSettled((car.images || []).map((img) => deleteImage(img.path)));
  await deleteDoc(doc(db, 'cars', car.id));
}

export async function uploadImage(carId, file, onProgress) {
  const compressed = await imageCompression(file, {
    maxSizeMB: 1.2,
    maxWidthOrHeight: 2000,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.85,
  });
  const safeName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 40) || 'photo';
  const path = `cars/${carId}/${Date.now()}-${safeName}.webp`;
  const task = uploadBytesResumable(ref(storage, path), compressed, {
    contentType: 'image/webp',
    cacheControl: 'public, max-age=31536000',
  });
  await new Promise((resolve, reject) => {
    task.on('state_changed', (s) => onProgress?.(s.bytesTransferred / s.totalBytes), reject, resolve);
  });
  const url = await getDownloadURL(task.snapshot.ref);
  return { url, path };
}

export async function deleteImage(path) {
  if (!path || !storage) return;
  try {
    await deleteObject(ref(storage, path));
  } catch (e) {
    if (e?.code !== 'storage/object-not-found') throw e;
  }
}
