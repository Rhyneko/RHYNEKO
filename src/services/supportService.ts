import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sanitizeSafeUrl } from './musicSearch';

export type SupportCategory = 'advice' | 'problem';
export type SupportStatus = 'open' | 'resolved';

export interface SupportTicket {
  id: string;
  senderUid: string;
  category: SupportCategory;
  message: string;
  status: SupportStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface DonationSetting {
  donationUrl: string;
  platformLabel: string;
}

export interface DonorShoutout {
  id: string;
  ownerUid: string;
  displayName: string;
  socialHandle: string;
  note: string;
  status: 'pending' | 'visible' | 'hidden';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PendingDonorShoutout extends DonorShoutout {
  proofDetail: string;
}

export const SUPPORT_MESSAGE_MAX = 500;
export const SUPPORT_MESSAGE_MIN = 3;
export const DONOR_NAME_MAX = 60;
export const DONOR_HANDLE_MAX = 80;
export const DONOR_NOTE_MAX = 160;
export const DONOR_PROOF_MIN = 4;
export const DONOR_PROOF_MAX = 300;

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now()}_${rand}`.slice(0, 128);
}

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function submitSupportTicket(
  uid: string,
  category: SupportCategory,
  rawMessage: string,
): Promise<void> {
  const message = rawMessage.trim().slice(0, SUPPORT_MESSAGE_MAX);
  if (message.length < SUPPORT_MESSAGE_MIN) {
    throw new Error('Please write at least a few words.');
  }

  const ticketId = makeSafeId('sup');
  const path = `support_tickets/${ticketId}`;
  try {
    await setDoc(doc(db, 'support_tickets', ticketId), {
      senderUid: uid,
      category,
      message,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToSupportTickets(
  uid: string,
  isCreator: boolean,
  onData: (tickets: SupportTicket[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'support_tickets';
  const q = isCreator
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('senderUid', '==', uid), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            senderUid: String(data.senderUid || ''),
            category: (data.category === 'problem' ? 'problem' : 'advice') as SupportCategory,
            message: String(data.message || ''),
            status: (data.status === 'resolved' ? 'resolved' : 'open') as SupportStatus,
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function toggleSupportTicketStatus(
  ticketId: string,
  nextStatus: SupportStatus,
): Promise<void> {
  const path = `support_tickets/${ticketId}`;
  try {
    await updateDoc(doc(db, 'support_tickets', ticketId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchDonationSetting(): Promise<DonationSetting> {
  const path = 'settings/donation';
  try {
    const snap = await getDoc(doc(db, 'settings', 'donation'));
    if (!snap.exists()) {
      return { donationUrl: '', platformLabel: '' };
    }
    const data = snap.data() as Record<string, unknown>;
    return {
      donationUrl: sanitizeSafeUrl(String(data.donationUrl || '')),
      platformLabel: String(data.platformLabel || '').slice(0, 60),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDonationSetting(
  rawUrl: string,
  rawLabel: string,
): Promise<DonationSetting> {
  const donationUrl = sanitizeSafeUrl(rawUrl).slice(0, 500);
  if (rawUrl.trim() && !donationUrl) {
    throw new Error('Enter a valid https:// donation link (PayPal, Ko-fi, Stripe, etc.).');
  }
  const platformLabel = rawLabel.trim().slice(0, 60) || 'Support Link';

  const path = 'settings/donation';
  try {
    await setDoc(doc(db, 'settings', 'donation'), {
      donationUrl,
      platformLabel,
      updatedAt: serverTimestamp(),
    });
    return { donationUrl, platformLabel };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapDonorShoutout(
  id: string,
  data: Record<string, unknown>,
): DonorShoutout {
  const rawStatus = data.status;
  const status: DonorShoutout['status'] =
    rawStatus === 'visible'
      ? 'visible'
      : rawStatus === 'hidden'
        ? 'hidden'
        : 'pending';
  return {
    id,
    ownerUid: String(data.ownerUid || ''),
    displayName: String(data.displayName || ''),
    socialHandle: String(data.socialHandle || ''),
    note: String(data.note || ''),
    status,
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

export async function submitDonorShoutout(
  uid: string,
  rawName: string,
  rawHandle: string,
  rawProof: string,
  rawNote: string,
  isCreator: boolean,
): Promise<void> {
  const displayName = rawName.trim().slice(0, DONOR_NAME_MAX);
  const socialHandle = rawHandle.trim().slice(0, DONOR_HANDLE_MAX);
  const proofDetail = rawProof.trim().slice(0, DONOR_PROOF_MAX);
  const note = rawNote.trim().slice(0, DONOR_NOTE_MAX);

  if (!displayName) {
    throw new Error('Please enter your name or social media handle.');
  }
  if (proofDetail.length < DONOR_PROOF_MIN) {
    throw new Error(
      'Please enter proof of your contribution (Cash App $tag, receipt ID, or emailed screenshot note).',
    );
  }

  const shoutoutId = makeSafeId('supporter');
  const path = `donor_shoutouts/${shoutoutId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'donor_shoutouts', shoutoutId), {
      ownerUid: uid,
      displayName,
      socialHandle,
      note,
      status: isCreator ? 'visible' : 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'donor_shoutouts', shoutoutId, 'private', 'proof'), {
      ownerUid: uid,
      proofDetail,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToDonorShoutouts(
  onData: (shoutouts: DonorShoutout[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'donor_shoutouts';
  const q = query(
    collection(db, path),
    where('status', '==', 'visible'),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDonorShoutout(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToMyDonorShoutouts(
  uid: string,
  onData: (shoutouts: DonorShoutout[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'donor_shoutouts';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', uid),
    limit(15),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDonorShoutout(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToPendingDonorShoutouts(
  onData: (items: PendingDonorShoutout[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'donor_shoutouts';
  const q = query(
    collection(db, path),
    where('status', '==', 'pending'),
    limit(50),
  );

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const baseItems = snapshot.docs
          .map((d) =>
            mapDonorShoutout(d.id, d.data() as Record<string, unknown>),
          )
          .sort((a, b) => b.createdAtMs - a.createdAtMs);

        const withProof = await Promise.all(
          baseItems.map(async (item) => {
            try {
              const proofSnap = await getDoc(
                doc(db, 'donor_shoutouts', item.id, 'private', 'proof'),
              );
              const proofDetail = proofSnap.exists()
                ? String(proofSnap.data().proofDetail || '')
                : '';
              return { ...item, proofDetail };
            } catch {
              return { ...item, proofDetail: '' };
            }
          }),
        );
        onData(withProof);
      } catch (err) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function approveDonorShoutout(shoutoutId: string): Promise<void> {
  const path = `donor_shoutouts/${shoutoutId}`;
  try {
    await updateDoc(doc(db, 'donor_shoutouts', shoutoutId), {
      status: 'visible',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDonorShoutout(shoutoutId: string): Promise<void> {
  const path = `donor_shoutouts/${shoutoutId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'donor_shoutouts', shoutoutId, 'private', 'proof'));
    batch.delete(doc(db, 'donor_shoutouts', shoutoutId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}


