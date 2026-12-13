/**
 * Security Rules Verification Suite (Dirty Dozen Vectors)
 * Intended for execution against Firebase Local Emulator Suite (@firebase/rules-unit-testing).
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated Drop Create',
    path: '/drops/drop_unauth',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Drop',
    path: '/drops/drop_spoof',
    payload: { senderUid: 'victim_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    auth: { uid: 'u1', email_verified: false },
    path: '/drops/drop_unverified',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    path: '/drops/drop_shadow',
    payload: { isFeatured: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Counter Tampering on Create',
    path: '/drops/drop_counter',
    payload: { timesExchanged: 50, resonances: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Timestamp Spoofing',
    path: '/drops/drop_time',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning',
    path: '/drops/bad$id!poison',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Resource Exhaustion Oversized String',
    path: '/drops/drop_huge',
    payload: { moodNote: 'x'.repeat(250) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Blanket Pool List Without Status Filter',
    query: 'collection("drops")',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Stranger Title Tampering During Claim',
    path: '/drops/stranger_drop',
    update: { title: 'Hacked Title' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Exchange Shelf Snooping',
    path: '/exchanges/user_a_exchange',
    actor: 'user_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned Exchange Fraud',
    path: '/exchanges/orphan_ex',
    payload: { sentDropId: 'missing_drop', receivedDropId: 'missing_drop_2' },
    expected: 'PERMISSION_DENIED',
  },
] as const;
