const DB_NAME = "gramlinkOfflineDB";
const DB_VERSION = 2;
const RESOURCES_STORE = "resources";
const PENDING_BOOKINGS_STORE = "pendingBookings";
const PENDING_CANCELLATIONS_STORE = "pendingCancellations";

let dbInstance = null;

const openOfflineDB = () => {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(RESOURCES_STORE)) {
        db.createObjectStore(RESOURCES_STORE, { keyPath: "_id" });
      }

      if (!db.objectStoreNames.contains(PENDING_BOOKINGS_STORE)) {
        db.createObjectStore(PENDING_BOOKINGS_STORE, { keyPath: "localId" });
      }

    if (!db.objectStoreNames.contains(PENDING_CANCELLATIONS_STORE)) {
        db.createObjectStore(PENDING_CANCELLATIONS_STORE, { keyPath: "localId" });
    }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = (event) => reject(event.target.error);
  });
};

const saveResourcesOffline = async (resources) => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(RESOURCES_STORE, "readwrite");
    const store = transaction.objectStore(RESOURCES_STORE);

    store.clear();
    resources.forEach((resource) => store.put(resource));

    transaction.oncomplete = () => resolve(true);
    transaction.onerror = (event) => reject(event.target.error);
  });
};

const getResourcesOffline = async () => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(RESOURCES_STORE, "readonly");
    const store = transaction.objectStore(RESOURCES_STORE);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = (event) => reject(event.target.error);
  });
};

const savePendingBooking = async (booking) => {
  const db = await openOfflineDB();
  const bookingWithId = {
    ...booking,
    localId: "offline_" + Date.now() + "_" + Math.random()
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_BOOKINGS_STORE, "readwrite");
    const store = transaction.objectStore(PENDING_BOOKINGS_STORE);
    store.add(bookingWithId);

    transaction.oncomplete = () => resolve(bookingWithId);
    transaction.onerror = (event) => reject(event.target.error);
  });
};

const getPendingBookings = async () => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_BOOKINGS_STORE, "readonly");
    const store = transaction.objectStore(PENDING_BOOKINGS_STORE);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = (event) => reject(event.target.error);
  });
};

const deletePendingBooking = async (localId) => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_BOOKINGS_STORE, "readwrite");
    const store = transaction.objectStore(PENDING_BOOKINGS_STORE);
    store.delete(localId);

    transaction.oncomplete = () => resolve(true);
    transaction.onerror = (event) => reject(event.target.error);
  });
};

const savePendingCancellation = async (bookingId) => {
  const db = await openOfflineDB();
  const cancellation = {
    localId: "cancel_" + Date.now() + "_" + Math.random(),
    bookingId
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_CANCELLATIONS_STORE, "readwrite");
    const store = transaction.objectStore(PENDING_CANCELLATIONS_STORE);
    store.add(cancellation);

    transaction.oncomplete = () => resolve(cancellation);
    transaction.onerror = (event) => reject(event.target.error);
  });
};

const getPendingCancellations = async () => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_CANCELLATIONS_STORE, "readonly");
    const store = transaction.objectStore(PENDING_CANCELLATIONS_STORE);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = (event) => reject(event.target.error);
  });
};

const deletePendingCancellation = async (localId) => {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PENDING_CANCELLATIONS_STORE, "readwrite");
    const store = transaction.objectStore(PENDING_CANCELLATIONS_STORE);
    store.delete(localId);

    transaction.oncomplete = () => resolve(true);
    transaction.onerror = (event) => reject(event.target.error);
  });
};

console.log("offlineDb.js loaded successfully");