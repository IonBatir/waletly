import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const wallet = { name: "Bank", type: "Bank", currency: "CHF", balance: 100 };
const transaction = {
  type: "expense",
  category: "Groceries",
  amount: 10,
  currency: "CHF",
  walletId: "bank",
  note: "",
  date: 0,
};

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-waletly-rules",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/ana/wallets/bank"), wallet);
  });
});

afterAll(() => env.cleanup());

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const signedOut = () => env.unauthenticatedContext().firestore();

describe("Firestore rules", () => {
  it("lets the owner read and change their wallets", async () => {
    const ref = doc(as("ana"), "users/ana/wallets/bank");
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(updateDoc(ref, { balance: 90.5 }));
    await assertSucceeds(deleteDoc(ref));
  });

  it("keeps other users out", async () => {
    const db = as("ben");
    await assertFails(getDocs(collection(db, "users/ana/wallets")));
    await assertFails(getDocs(collection(db, "users/ana/transactions")));
    await assertFails(
      updateDoc(doc(db, "users/ana/wallets/bank"), { balance: 0 }),
    );
    await assertFails(
      addDoc(collection(db, "users/ana/transactions"), transaction),
    );
  });

  it("keeps signed-out visitors out", async () => {
    await assertFails(getDoc(doc(signedOut(), "users/ana/wallets/bank")));
    await assertFails(setDoc(doc(signedOut(), "users/x/wallets/a"), wallet));
  });

  it("refuses a balance that is not a number", async () => {
    await assertFails(
      updateDoc(doc(as("ana"), "users/ana/wallets/bank"), { balance: "90" }),
    );
  });

  it("refuses transactions with a wrong type or amount", async () => {
    const transactions = collection(as("ana"), "users/ana/transactions");
    await assertSucceeds(addDoc(transactions, transaction));
    await assertFails(addDoc(transactions, { ...transaction, amount: 0 }));
    await assertFails(addDoc(transactions, { ...transaction, amount: -5 }));
    await assertFails(addDoc(transactions, { ...transaction, type: "gift" }));
  });

  it("denies every other path", async () => {
    await assertFails(getDoc(doc(as("ana"), "settings/app")));
    await assertFails(setDoc(doc(as("ana"), "users/ana/other/x"), { a: 1 }));
  });
});
