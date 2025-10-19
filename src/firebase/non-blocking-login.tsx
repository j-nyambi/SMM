
'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { errorEmitter } from './error-emitter';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

export async function login(auth: Auth, email: string) {
  try {
    // For this demo, all users share the same password.
    // In a real app, you would use a secure password.
    await signInWithEmailAndPassword(auth, email, 'password');
  } catch (error: any) {
    errorEmitter.emit('auth-error', error);
  }
}
