// Crée le compte administrateur, ou change son mot de passe.
// Utilisation : npm run admin:create
import "dotenv/config";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { auth } from "../src/lib/auth";
import { db } from "../src/lib/db";

// Le texte saisi peut être masqué (pour le mot de passe).
let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

function ask(question: string, secret = false) {
  return new Promise<string>((resolve) => {
    rl.question(question, (answer) => {
      if (secret) process.stdout.write("\n");
      hidden = false;
      resolve(answer);
    });
    hidden = secret;
  });
}

async function main() {
  const email = (await ask("Email admin : ")).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email invalide.");

  const password = await ask("Mot de passe (12 caractères minimum) : ", true);
  if (password.length < 12 || password.length > 128)
    throw new Error("Le mot de passe doit contenir entre 12 et 128 caractères.");
  if (password !== (await ask("Confirmez le mot de passe : ", true)))
    throw new Error("Les deux mots de passe sont différents.");

  const context = await auth.$context;
  const hash = await context.password.hash(password);
  const existing = await context.internalAdapter.findUserByEmail(email, { includeAccounts: false });

  if (existing) {
    await context.internalAdapter.updatePassword(existing.user.id, hash);
    // Le changement de mot de passe déconnecte les sessions ouvertes.
    await db.session.deleteMany({ where: { userId: existing.user.id } });
    console.log("Mot de passe mis à jour.");
    return;
  }

  // Un seul compte administrateur.
  if ((await db.user.count()) > 0)
    throw new Error("Un compte admin existe déjà avec un autre email.");

  const user = await context.internalAdapter.createUser(
    { email, name: "Admin", emailVerified: true },
    { method: "email-password" },
  );
  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: hash,
  });
  console.log("Compte admin créé.");
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await db.$disconnect();
  });
