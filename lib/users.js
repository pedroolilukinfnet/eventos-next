import { createHash } from "node:crypto";
import { doc, getDoc, runTransaction } from "firebase/firestore";
import { getDb } from "./firebase";
import { hashPassword, verifyPassword } from "./password";
import { HttpError } from "./http";

// O ID do documento e derivado do e-mail normalizado. Assim, a verificacao
// de e-mail duplicado acontece de forma atomica dentro de uma transacao.
export function userIdFromEmail(email) {
  return createHash("sha256").update(email).digest("hex");
}

export async function createUser({ name, email, password }) {
  const db = getDb();
  const userId = userIdFromEmail(email);
  const ref = doc(db, "users", userId);
  const passwordHash = await hashPassword(password);

  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    if (snapshot.exists()) {
      throw new HttpError(409, "Já existe uma conta com este e-mail.", {
        email: ["Já existe uma conta com este e-mail."],
      });
    }

    tx.set(ref, {
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    });
  });

  return { userId, name, email };
}

export async function authenticateUser({ email, password }) {
  const snapshot = await getDoc(doc(getDb(), "users", userIdFromEmail(email)));
  const invalid = new HttpError(401, "E-mail ou senha inválidos.");

  if (!snapshot.exists()) throw invalid;

  const data = snapshot.data();
  const isValid = await verifyPassword(password, data.passwordHash);
  if (!isValid) throw invalid;

  return { userId: snapshot.id, name: data.name, email: data.email };
}
