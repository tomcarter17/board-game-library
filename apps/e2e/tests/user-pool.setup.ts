import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { test as setup } from "@playwright/test";

import { signUpNewUser } from "./helpers";
import { POOL_USERS, poolUserFiles } from "./user-pool";

// One at a time, so the run's sign-ups don't trip Neon Auth's rate limit. See user-pool.ts
setup.describe.configure({ mode: "serial" });

for (const key of POOL_USERS) {
  setup(`sign up ${key}`, async ({ browser }) => {
    const context = await browser.newContext();
    const user = await signUpNewUser(await context.newPage());
    const files = poolUserFiles(key);

    mkdirSync(path.dirname(files.user), { recursive: true });
    writeFileSync(files.user, JSON.stringify(user));
    await context.storageState({ path: files.storageState });
    await context.close();
  });
}
