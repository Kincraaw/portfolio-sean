import { userInfo } from "node:os";

/** Base réservée aux tests. DATABASE_URL (ta vraie base) n'est jamais utilisée. */
export function testDatabaseUrl() {
  const url =
    process.env.TEST_DATABASE_URL ??
    `postgresql://${userInfo().username}@localhost:5432/portfolio_sean_test`;

  // Les tests effacent la base : on refuse tout nom qui ne finit pas par « _test ».
  if (!new URL(url).pathname.endsWith("_test"))
    throw new Error("La base de test doit avoir un nom qui finit par « _test ».");

  return url;
}
