import { load, save } from "./store";

let seq = 1;

function id() {
  seq += 1;
  return "d" + Date.now().toString(36) + seq;
}

function parts(segments) {
  return segments.filter((part) => part !== undefined && part !== null && part !== "").join("/");
}

export function getFirestore() {
  return { demo: true };
}
export function connectFirestoreEmulator() {}

export function collection(_db, path) {
  return { kind: "collection", path };
}

export function doc(first, ...rest) {
  if (first && first.kind === "collection" && rest.length === 0) {
    return { kind: "doc", path: first.path + "/" + id() };
  }
  if (first && first.kind === "doc") return first;
  const path = parts(rest);
  return { kind: "doc", path };
}

export function documentId() {
  return "__name__";
}

function fieldValue(row, key, docId) {
  if (key === "__name__") return docId;
  return row[key];
}

function compare(a, b) {
  const av = a && typeof a === "object" && "seconds" in a ? a.seconds : a;
  const bv = b && typeof b === "object" && "seconds" in b ? b.seconds : b;
  if (av === bv) return 0;
  return av > bv ? 1 : -1;
}

function matches(row, docId, clause) {
  const value = fieldValue(row, clause.field, docId);
  if (clause.op === "==") return value === clause.value;
  if (clause.op === ">=") return String(value) >= String(clause.value);
  if (clause.op === "<") return String(value) < String(clause.value);
  if (clause.op === "in") return Array.isArray(clause.value) && clause.value.includes(value);
  return false;
}

function snapDoc(path, row) {
  const idPart = path.split("/").pop();
  return {
    id: idPart,
    exists: () => row != null,
    data: () => (row ? { ...row } : undefined),
  };
}

function list(path) {
  const db = load();
  const prefix = path + "/";
  return Object.keys(db)
    .filter((key) => key.startsWith(prefix) && key.slice(prefix.length).indexOf("/") === -1)
    .map((key) => ({ path: key, id: key.slice(prefix.length), row: db[key] }));
}

function runQuery(q) {
  let rows = list(q.path);
  for (const clause of q.clauses) rows = rows.filter((item) => matches(item.row, item.id, clause));
  if (q.order) {
    rows.sort((a, b) => {
      const diff = compare(fieldValue(a.row, q.order.field, a.id), fieldValue(b.row, q.order.field, b.id));
      return q.order.dir === "desc" ? -diff : diff;
    });
  }
  if (q.max != null) rows = rows.slice(0, q.max);
  return {
    docs: rows.map((item) => snapDoc(item.path, item.row)),
    empty: rows.length === 0,
    size: rows.length,
  };
}

export function query(base, ...constraints) {
  const q = { kind: "query", path: base.path, clauses: [], order: null, max: null };
  for (const item of constraints) {
    if (item.type === "where") q.clauses.push(item);
    if (item.type === "orderBy") q.order = item;
    if (item.type === "limit") q.max = item.n;
  }
  return q;
}

export function where(field, op, value) {
  return { type: "where", field, op, value };
}
export function orderBy(field, dir = "asc") {
  return { type: "orderBy", field, dir };
}
export function limit(n) {
  return { type: "limit", n };
}

export function getDoc(ref) {
  const db = load();
  return Promise.resolve(snapDoc(ref.path, db[ref.path] || null));
}

export function getDocs(target) {
  if (target.kind === "query") return Promise.resolve(runQuery(target));
  return Promise.resolve(runQuery({ path: target.path, clauses: [], order: null, max: null }));
}

function applyWrite(db, path, data, merge) {
  const next = merge && db[path] ? { ...db[path] } : {};
  for (const [key, value] of Object.entries(data || {})) {
    if (value && value.__increment) next[key] = Number(next[key] || db[path]?.[key] || 0) + value.__increment;
    else if (value && value.__server) next[key] = { seconds: Math.floor(Date.now() / 1000) };
    else next[key] = value;
  }
  db[path] = next;
}

export function addDoc(col, data) {
  const ref = doc(col);
  const db = load();
  applyWrite(db, ref.path, data, false);
  save(db);
  return Promise.resolve(ref);
}

export function updateDoc(ref, data) {
  const db = load();
  if (!db[ref.path]) return Promise.reject(new Error("missing " + ref.path));
  applyWrite(db, ref.path, data, true);
  save(db);
  return Promise.resolve();
}

export function deleteDoc(ref) {
  const db = load();
  delete db[ref.path];
  save(db);
  return Promise.resolve();
}

export function increment(n) {
  return { __increment: n };
}
export function serverTimestamp() {
  return { __server: true };
}

export function writeBatch() {
  const ops = [];
  return {
    set(ref, data) {
      ops.push({ type: "set", ref, data });
    },
    update(ref, data) {
      ops.push({ type: "update", ref, data });
    },
    delete(ref) {
      ops.push({ type: "delete", ref });
    },
    commit() {
      const db = load();
      for (const op of ops) {
        if (op.type === "delete") delete db[op.ref.path];
        else applyWrite(db, op.ref.path, op.data, op.type === "update");
      }
      save(db);
      return Promise.resolve();
    },
  };
}

export function runTransaction(_db, fn) {
  const db = load();
  const tx = {
    get(ref) {
      return Promise.resolve(snapDoc(ref.path, db[ref.path] || null));
    },
    set(ref, data) {
      applyWrite(db, ref.path, data, false);
    },
    update(ref, data) {
      applyWrite(db, ref.path, data, true);
    },
    delete(ref) {
      delete db[ref.path];
    },
  };
  return Promise.resolve(fn(tx)).then((result) => {
    save(db);
    return result;
  });
}

export function onSnapshot(target, cb) {
  getDocs(target).then(cb);
  return () => {};
}

export class Timestamp {
  constructor(seconds) {
    this.seconds = seconds;
  }
}
