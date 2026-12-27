const KEY = "threadly-demo-user";
const listeners = new Set();

function readUser() {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

const auth = {
  currentUser: null,
};

function emit() {
  auth.currentUser = readUser();
  listeners.forEach((fn) => fn(auth.currentUser));
}

if (typeof window !== "undefined") emit();

function makeUser(email) {
  const clean = String(email || "demo@threadly.local").trim().toLowerCase();
  return {
    uid: "demo-" + clean.replace(/[^a-z0-9]/g, "").slice(0, 24),
    email: clean,
    displayName: clean.split("@")[0],
    photoURL: "",
    emailVerified: true,
  };
}

function signIn(email) {
  const user = makeUser(email);
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(user));
  emit();
  return Promise.resolve({ user });
}

export function getAuth() {
  auth.currentUser = readUser();
  return auth;
}
export function connectAuthEmulator() {}
export function onAuthStateChanged(_auth, cb) {
  listeners.add(cb);
  cb(readUser());
  return () => listeners.delete(cb);
}
export function onIdTokenChanged(authObj, cb) {
  return onAuthStateChanged(authObj, cb);
}
export function signInWithEmailAndPassword(_auth, email) {
  return signIn(email);
}
export function createUserWithEmailAndPassword(_auth, email) {
  return signIn(email);
}
export function signInWithPopup() {
  return signIn("demo@threadly.local");
}
export function signOut() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(KEY);
  emit();
  return Promise.resolve();
}
export function sendPasswordResetEmail() {
  return Promise.resolve();
}
export function sendEmailVerification() {
  return Promise.resolve();
}
export function sendSignInLinkToEmail() {
  return Promise.resolve();
}
export function signInWithEmailLink() {
  return signIn("demo@threadly.local");
}
export function updateEmail() {
  return Promise.resolve();
}
export function updatePassword() {
  return Promise.resolve();
}
export function updateProfile() {
  return Promise.resolve();
}
export function verifyBeforeUpdateEmail() {
  return Promise.resolve();
}
export class GoogleAuthProvider {}
export class FacebookAuthProvider {}
export class GithubAuthProvider {}
export class TwitterAuthProvider {}
export class OAuthProvider {
  constructor() {}
}
