const files = new Map();

export function getStorage() {
  return {};
}
export function connectStorageEmulator() {}
export function ref(_storage, path) {
  return { path };
}
export function uploadString(fileRef, data) {
  files.set(fileRef.path, data);
  return Promise.resolve({ ref: fileRef });
}
export function getDownloadURL(fileRef) {
  return Promise.resolve(files.get(fileRef.path) || "");
}
export function deleteObject(fileRef) {
  if (!files.has(fileRef.path)) {
    const err = new Error("missing");
    err.code = "storage/object-not-found";
    return Promise.reject(err);
  }
  files.delete(fileRef.path);
  return Promise.resolve();
}
