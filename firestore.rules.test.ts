// Security Rules Verification Specification for Dirty Dozen Payloads
export const DIRTY_DOZEN_TESTS = [
  { name: 'Unauthenticated read on globalMessages', path: '/globalMessages/msg1', op: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated create on users', path: '/users/u1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed authorId in globalMessages', path: '/globalMessages/msg1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed authorName in globalMessages', path: '/globalMessages/msg1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Backdated createdAt timestamp', path: '/globalMessages/msg1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized message (>500 chars)', path: '/globalMessages/msg1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow ghost field on user profile', path: '/users/u1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Non-member read on party messages', path: '/parties/p1/messages', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Non-member write on party messages', path: '/parties/p1/messages/m1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Creating party without owner member doc', path: '/parties/p1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Listing /parties or /partyCodes globally', path: '/parties', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Reading another user room index', path: '/userParties/otherUser/rooms', op: 'list', expected: 'PERMISSION_DENIED' },
];
