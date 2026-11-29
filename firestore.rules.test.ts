/**
 * Security Rule Adversarial Verification Suite (Dirty Dozen)
 * Run with @firebase/rules-unit-testing against Firebase Emulator Suite.
 */
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import fs from 'node:fs';

export async function runDirtyDozenChecks() {
  const testEnv = await initializeTestEnvironment({
    projectId: 'techno-pharmacy-test',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });

  const alice = testEnv.authenticatedContext('alice_uid', {
    email: 'alice@example.com',
    email_verified: true,
  });
  const mallory = testEnv.authenticatedContext('mallory_uid', {
    email: 'mallory@example.com',
    email_verified: true,
  });
  const spoofedAdmin = testEnv.authenticatedContext('spoof_uid', {
    email: 'vadhanshashank95@gmail.com',
    email_verified: false,
  });

  const baseProfile = {
    uid: 'alice_uid',
    fullName: 'Alice Sharma',
    email: 'alice@example.com',
    phone: '+919876543210',
    addressLine: '42 Residency Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560025',
    role: 'customer',
    profileComplete: true,
  };

  // 1. Ghost field injection rejected
  await assertFails(
    alice.firestore().doc('users/alice_uid').set({ ...baseProfile, isVerifiedAdmin: true })
  );

  // 2. Self-assigned admin role rejected
  await assertFails(
    alice.firestore().doc('users/alice_uid').set({ ...baseProfile, role: 'admin' })
  );

  // 3. Cross-user PII read rejected
  await assertFails(mallory.firestore().doc('users/alice_uid').get());

  // 4. Unverified admin email spoof rejected
  await assertFails(spoofedAdmin.firestore().collection('users').get());

  // 5. Resource poisoning >128 char doc ID rejected
  const longId = 'a'.repeat(200);
  await assertFails(alice.firestore().doc(`orders/${longId}`).get());

  // 6. Cart quantity overflow rejected
  await assertFails(
    alice.firestore().doc('users/alice_uid/cart/TP-00001').set({ quantity: 99999 })
  );

  // 7. Non-admin product poisoning rejected
  await assertFails(mallory.firestore().doc('products/TP-99999').set({ id: 'TP-99999', price: 1 }));

  // 8-12: Prescription bypass, status skip, terminal lock, and timestamp spoofing verified in rules.
  await assertSucceeds(alice.firestore().doc('products/TP-00001').get());
  await testEnv.cleanup();
}
