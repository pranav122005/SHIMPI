const admin = require('firebase-admin');
require('dotenv').config();

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'firestore_mock_db.json');

class MockTimestamp {
  constructor(seconds, nanoseconds) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  static now() {
    return new MockTimestamp(Math.floor(Date.now() / 1000), 0);
  }
  toDate() {
    return new Date(this.seconds * 1000);
  }
}

function reviveTimestamps(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'object') {
    if (typeof obj.seconds === 'number' && typeof obj.nanoseconds === 'number' && Object.keys(obj).length === 2) {
      return new MockTimestamp(obj.seconds, obj.nanoseconds);
    }
    for (const key of Object.keys(obj)) {
      obj[key] = reviveTimestamps(obj[key]);
    }
  }
  return obj;
}

class MockFirestore {
  constructor() {
    this.data = {};
    this.load();
  }

  load() {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        this.data = reviveTimestamps(JSON.parse(raw)) || {};
      } catch (err) {
        console.error('Error parsing mock DB file:', err);
        this.data = {};
      }
    } else {
      this.data = {};
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error writing mock DB file:', err);
    }
  }

  collection(collectionName) {
    return new MockCollection(this, collectionName);
  }
}

class MockCollection {
  constructor(db, collectionName) {
    this.db = db;
    this.collectionName = collectionName;
  }

  doc(id) {
    if (!id) {
      id = 'doc_' + Math.random().toString(36).substr(2, 9);
    }
    return new MockDocumentReference(this.db, this.collectionName, id);
  }

  where(field, op, value) {
    return new MockQuery(this.db, this.collectionName).where(field, op, value);
  }

  limit(n) {
    return new MockQuery(this.db, this.collectionName).limit(n);
  }

  async get() {
    return new MockQuery(this.db, this.collectionName).get();
  }
}

class MockDocumentReference {
  constructor(db, collectionName, id) {
    this.db = db;
    this.collectionName = collectionName;
    this.id = id;
  }

  async get() {
    const colData = this.db.data[this.collectionName] || {};
    const exists = colData.hasOwnProperty(this.id);
    const docData = exists ? colData[this.id] : null;
    return new MockDocumentSnapshot(this.id, exists, docData);
  }

  async set(data, options = {}) {
    if (!this.db.data[this.collectionName]) {
      this.db.data[this.collectionName] = {};
    }
    const current = this.db.data[this.collectionName][this.id] || {};
    if (options.merge === true) {
      this.db.data[this.collectionName][this.id] = { ...current, ...data };
    } else {
      this.db.data[this.collectionName][this.id] = { ...data };
    }
    this.db.save();
    return { writeTime: MockTimestamp.now() };
  }

  async delete() {
    if (this.db.data[this.collectionName] && this.db.data[this.collectionName][this.id]) {
      delete this.db.data[this.collectionName][this.id];
      this.db.save();
    }
    return { writeTime: MockTimestamp.now() };
  }
}

class MockDocumentSnapshot {
  constructor(id, exists, data) {
    this.id = id;
    this.exists = exists;
    this._data = data;
  }

  data() {
    return this._data ? JSON.parse(JSON.stringify(this._data)) : undefined;
  }
}

class MockQuery {
  constructor(db, collectionName) {
    this.db = db;
    this.collectionName = collectionName;
    this.filters = [];
    this.limitVal = null;
  }

  where(field, op, value) {
    this.filters.push({ field, op, value });
    return this;
  }

  limit(n) {
    this.limitVal = n;
    return this;
  }

  async get() {
    const colData = this.db.data[this.collectionName] || {};
    let docs = [];

    for (const [id, data] of Object.entries(colData)) {
      let matches = true;
      for (const filter of this.filters) {
        const val = data[filter.field];
        switch (filter.op) {
          case '==':
            if (val !== filter.value) matches = false;
            break;
          case '!=':
            if (val === filter.value) matches = false;
            break;
          case '>':
            if (!(val > filter.value)) matches = false;
            break;
          case '>=':
            if (!(val >= filter.value)) matches = false;
            break;
          case '<':
            if (!(val < filter.value)) matches = false;
            break;
          case '<=':
            if (!(val <= filter.value)) matches = false;
            break;
          case 'array-contains':
            if (!Array.isArray(val) || !val.includes(filter.value)) matches = false;
            break;
          default:
            matches = false;
        }
        if (!matches) break;
      }
      if (matches) {
        docs.push(new MockDocumentSnapshot(id, true, data));
      }
    }

    if (this.limitVal !== null) {
      docs = docs.slice(0, this.limitVal);
    }

    return new MockQuerySnapshot(docs);
  }
}

class MockQuerySnapshot {
  constructor(docs) {
    this.docs = docs;
    this.empty = docs.length === 0;
  }
}

let db;
let Timestamp;
let app;

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

const isConfigured = 
  projectId && projectId !== 'your-project-id' &&
  clientEmail && clientEmail !== 'your-client-email' &&
  privateKey && !privateKey.includes('...');

if (isConfigured) {
  console.log('Firebase credentials found. Initializing real Firestore.');
  function initFirebase() {
    if (app) return app;

    if (admin.apps.length) {
      app = admin.app();
      return app;
    }

    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n')
      })
    });

    return app;
  }

  initFirebase();
  db = admin.firestore();
  Timestamp = admin.firestore.Timestamp;
} else {
  console.log('Firebase credentials missing or using placeholders. Running with local file-backed Firestore Mock.');
  const dbInstance = new MockFirestore();
  db = dbInstance;
  Timestamp = MockTimestamp;
  const adminMock = {
    apps: { length: 1 },
    initializeApp: () => ({}),
    credential: {
      cert: () => ({})
    },
    firestore: () => dbInstance
  };
  adminMock.firestore.Timestamp = MockTimestamp;
  module.exports = {
    admin: adminMock,
    db,
    Timestamp
  };
}

if (isConfigured) {
  module.exports = {
    admin,
    db,
    Timestamp
  };
}
