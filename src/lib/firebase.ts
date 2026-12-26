import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBpkPUJQYnxvgS5fGnGE6ofim_FdqtDufA',
  authDomain: 'baan-phak-jai.firebaseapp.com',
  projectId: 'baan-phak-jai',
  storageBucket: 'baan-phak-jai.firebasestorage.app',
  messagingSenderId: '413067898898',
  appId: '1:413067898898:web:8a931739efbfda76e168cb',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Keep signed-in session across visits cleanly
setPersistence(auth, browserLocalPersistence).catch(() => {
  // Fallback safely if browser blocks local persistence
});

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function mapAuthErrorToThai(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ Google กรุณาอนุญาตป๊อปอัปสำหรับเว็บนี้แล้วลองกดอีกครั้งนะครับ';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'คุณได้ปิดหน้าต่างเข้าสู่ระบบก่อนเสร็จสิ้น สามารถกดลองใหม่ได้ทุกเมื่อนะครับ';
    case 'auth/unauthorized-domain':
      return 'โดเมนนี้ยังไม่ได้เพิ่มใน Authorized Domains ของ Firebase Auth (สามารถใช้งานแบบ Guest ไปก่อนได้ทันทีนะครับ)';
    case 'auth/network-request-failed':
      return 'เชื่อมต่ออินเทอร์เน็ตไม่ได้ชั่วคราว กรุณาลองใหม่อีกครั้งนะครับ';
    case 'auth/operation-not-allowed':
      return 'ระบบ Google Sign-In ยังไม่ถูกเปิดใช้งานในโปรเจกต์ Firebase นี้';
    default:
      return 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งหรือใช้งานแบบ Guest ไปก่อนนะครับ';
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function consumeGoogleRedirectResult(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch {
    return null;
  }
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export const ADMIN_EMAIL = 'xox89m97@gmail.com';

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified === true);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}
