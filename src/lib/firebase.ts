import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, where, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAXGqd2azl2egzc8eEGHsl-NZ7lalrmybM",
  authDomain: "jurista-7e95e.firebaseapp.com",
  projectId: "jurista-7e95e",
  storageBucket: "jurista-7e95e.firebasestorage.app",
  messagingSenderId: "251164298198",
  appId: "1:251164298198:web:42977ef23f5f3468da3277"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export interface OrderData {
  orderId: string;
  product: string;
  productEnglish: string;
  price: string;
  quantity: number;
  grind: string;
  additives: string;
  customerName: string;
  phone: string;
  notes: string;
  status: 'pending' | 'reviewing' | 'roasting' | 'quality_check' | 'shipping' | 'delivered';
  archived?: boolean;
  createdAt: Timestamp;
}

export async function submitOrder(order: Omit<OrderData, 'status' | 'createdAt'>) {
  return addDoc(collection(db, 'orders'), {
    ...order,
    status: 'pending',
    createdAt: Timestamp.now(),
  });
}

export async function getAllOrders(): Promise<(OrderData & { id: string })[]> {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() } as OrderData & { id: string }))
    .filter(o => !o.archived);
}

export async function getArchivedOrders(): Promise<(OrderData & { id: string })[]> {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() } as OrderData & { id: string }))
    .filter(o => o.archived);
}

export async function updateOrderStatus(docId: string, status: OrderData['status']) {
  return updateDoc(doc(db, 'orders', docId), { status });
}

export async function getOrderByOrderId(orderId: string): Promise<(OrderData & { id: string }) | null> {
  const q = query(collection(db, 'orders'), where('orderId', '==', orderId));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return { id: d.id, ...d.data() } as OrderData & { id: string };
}

export async function archiveOrder(docId: string) {
  return updateDoc(doc(db, 'orders', docId), { archived: true });
}

export async function restoreOrder(docId: string) {
  return updateDoc(doc(db, 'orders', docId), { archived: false });
}

export async function searchOrders(term: string): Promise<(OrderData & { id: string })[]> {
  const all = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
  const t = term.trim().toLowerCase();
  return all.docs
    .map(d => ({ id: d.id, ...d.data() } as OrderData & { id: string }))
    .filter(o =>
      o.orderId.toLowerCase() === t ||
      o.phone.includes(t)
    );
}

export interface CommentData {
  name: string;
  comment: string;
  photoUrl?: string;
  rating: number;
  createdAt: Timestamp;
}

export async function submitComment(data: Omit<CommentData, 'createdAt'>) {
  return addDoc(collection(db, 'comments'), {
    ...data,
    createdAt: Timestamp.now(),
  });
}

export async function getAllComments(): Promise<(CommentData & { id: string })[]> {
  const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as CommentData & { id: string }));
}

export async function deleteComment(docId: string) {
  return deleteDoc(doc(db, 'comments', docId));
}
