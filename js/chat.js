import {
  collection,
  doc,
  getDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, USERNAME_REGEX } from './firebase.js';

function randomId(prefix = 'p') {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return `${prefix}_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}

function generateJoinCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function subscribeGlobalMessages(onMessages, onError) {
  const path = 'globalMessages';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .reverse();
      onMessages(msgs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function sendGlobalMessage(profile, textRaw) {
  const text = textRaw.trim();
  if (!text) return;
  if (text.length > 500) {
    throw new Error('Messages must be 500 characters or fewer.');
  }
  const path = 'globalMessages';
  try {
    await addDoc(collection(db, path), {
      authorId: profile.uid,
      authorName: profile.username,
      text,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGlobalMessage(messageId) {
  const path = `globalMessages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'globalMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserRooms(uid, onRooms, onError) {
  const path = `userParties/${uid}/rooms`;
  const q = query(collection(db, 'userParties', uid, 'rooms'), orderBy('joinedAt', 'desc'), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      onRooms(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribePartyMessages(partyId, onMessages, onError) {
  const path = `parties/${partyId}/messages`;
  const q = query(
    collection(db, 'parties', partyId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .reverse();
      onMessages(msgs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribePartyMembers(partyId, onMembers, onError) {
  const path = `parties/${partyId}/members`;
  const q = query(collection(db, 'parties', partyId, 'members'), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      onMembers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function sendPartyMessage(partyId, profile, textRaw) {
  const text = textRaw.trim();
  if (!text) return;
  if (text.length > 500) {
    throw new Error('Messages must be 500 characters or fewer.');
  }
  const path = `parties/${partyId}/messages`;
  try {
    await addDoc(collection(db, 'parties', partyId, 'messages'), {
      authorId: profile.uid,
      authorName: profile.username,
      text,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePartyMessage(partyId, messageId) {
  const path = `parties/${partyId}/messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createPartyRoom(profile, nameRaw) {
  const name = nameRaw.trim();
  if (!name || name.length > 48) {
    throw new Error('Party name must be between 1 and 48 characters.');
  }

  const partyId = randomId('party');
  const joinCode = generateJoinCode();

  const batch = writeBatch(db);
  batch.set(doc(db, 'parties', partyId), {
    name,
    kind: 'party',
    ownerId: profile.uid,
    joinCode,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'parties', partyId, 'members', profile.uid), {
    uid: profile.uid,
    username: profile.username,
    role: 'owner',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'partyCodes', joinCode), {
    partyId,
    partyName: name,
    ownerId: profile.uid,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'userParties', profile.uid, 'rooms', partyId), {
    partyId,
    partyName: name,
    kind: 'party',
    joinCode,
    joinedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `parties/${partyId}`);
  }

  return { partyId, partyName: name, kind: 'party', joinCode };
}

export async function joinPartyByCode(profile, codeRaw) {
  const code = codeRaw.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(code)) {
    throw new Error('Enter a valid 6-character party code.');
  }

  let codeSnap;
  try {
    codeSnap = await getDoc(doc(db, 'partyCodes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `partyCodes/${code}`);
  }

  if (!codeSnap || !codeSnap.exists()) {
    throw new Error('No party found with that join code.');
  }

  const { partyId, partyName } = codeSnap.data();

  // Check if already a member
  let existingIndex;
  try {
    existingIndex = await getDoc(doc(db, 'userParties', profile.uid, 'rooms', partyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `userParties/${profile.uid}/rooms/${partyId}`);
  }
  if (existingIndex && existingIndex.exists()) {
    return existingIndex.data();
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'parties', partyId, 'members', profile.uid), {
    uid: profile.uid,
    username: profile.username,
    role: 'member',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'userParties', profile.uid, 'rooms', partyId), {
    partyId,
    partyName,
    kind: 'party',
    joinCode: code,
    joinedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `parties/${partyId}/members/${profile.uid}`);
  }

  return { partyId, partyName, kind: 'party', joinCode: code };
}

export async function startDirectMessage(profile, targetUsernameRaw) {
  const targetClean = targetUsernameRaw.trim();
  if (!USERNAME_REGEX.test(targetClean)) {
    throw new Error('Enter a valid username (3 to 20 letters, numbers, or underscores).');
  }
  const targetLower = targetClean.toLowerCase();
  if (targetLower === profile.usernameLower) {
    throw new Error('You cannot start a private chat with yourself.');
  }

  let userLookup;
  try {
    userLookup = await getDoc(doc(db, 'usernames', targetLower));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `usernames/${targetLower}`);
  }

  if (!userLookup || !userLookup.exists()) {
    throw new Error(`User "${targetClean}" was not found.`);
  }

  const { uid: targetUid, username: targetUsername } = userLookup.data();
  const sortedUids = [profile.uid, targetUid].sort();
  const dmId = `dm_${sortedUids[0]}_${sortedUids[1]}`;

  let existingRoom;
  try {
    existingRoom = await getDoc(doc(db, 'userParties', profile.uid, 'rooms', dmId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `userParties/${profile.uid}/rooms/${dmId}`);
  }
  if (existingRoom && existingRoom.exists()) {
    return existingRoom.data();
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'parties', dmId), {
    name: `${profile.username} & ${targetUsername}`,
    kind: 'dm',
    ownerId: profile.uid,
    joinCode: 'DM',
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'parties', dmId, 'members', profile.uid), {
    uid: profile.uid,
    username: profile.username,
    role: 'owner',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'parties', dmId, 'members', targetUid), {
    uid: targetUid,
    username: targetUsername,
    role: 'member',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'userParties', profile.uid, 'rooms', dmId), {
    partyId: dmId,
    partyName: targetUsername,
    kind: 'dm',
    joinCode: 'DM',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'userParties', targetUid, 'rooms', dmId), {
    partyId: dmId,
    partyName: profile.username,
    kind: 'dm',
    joinCode: 'DM',
    joinedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `parties/${dmId}`);
  }

  return { partyId: dmId, partyName: targetUsername, kind: 'dm', joinCode: 'DM' };
}

export async function inviteUserToParty(room, targetUsernameRaw) {
  const targetClean = targetUsernameRaw.trim();
  if (!USERNAME_REGEX.test(targetClean)) {
    throw new Error('Enter a valid username (3 to 20 letters, numbers, or underscores).');
  }
  const targetLower = targetClean.toLowerCase();

  let userLookup;
  try {
    userLookup = await getDoc(doc(db, 'usernames', targetLower));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `usernames/${targetLower}`);
  }

  if (!userLookup || !userLookup.exists()) {
    throw new Error(`User "${targetClean}" was not found.`);
  }

  const { uid: targetUid, username: targetUsername } = userLookup.data();
  const batch = writeBatch(db);
  batch.set(doc(db, 'parties', room.partyId, 'members', targetUid), {
    uid: targetUid,
    username: targetUsername,
    role: 'member',
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'userParties', targetUid, 'rooms', room.partyId), {
    partyId: room.partyId,
    partyName: room.partyName,
    kind: room.kind,
    joinCode: room.joinCode,
    joinedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `parties/${room.partyId}/members/${targetUid}`);
  }
}

export async function leavePartyRoom(uid, partyId) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'parties', partyId, 'members', uid));
  batch.delete(doc(db, 'userParties', uid, 'rooms', partyId));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `userParties/${uid}/rooms/${partyId}`);
  }
}
