import { neon } from "@neondatabase/serverless";
import { createServerFn } from "@tanstack/react-start";

import {
  clonePhonePackData,
  defaultPhonePackData,
  defaultSettings,
  toPublicPhonePackData,
  type PhonePackData,
} from "@/lib/phonepack-data";

interface PasswordInput {
  password: string;
}

interface SaveInput {
  password: string;
  data: PhonePackData;
}

async function hashPassword(password: string) {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getSql() {
  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    throw new Error("DATABASE_URL n’est pas configurée.");
  }
  return neon(databaseUrl);
}

async function readPhonePackData(): Promise<PhonePackData> {
  const sql = getSql();
  const rows = await sql`
    SELECT data
    FROM phonepack_state
    WHERE id = 'main'
    LIMIT 1
  `;

  const row = rows[0];
  if (row) {
    return row["data"] as PhonePackData;
  }

  const initialData = clonePhonePackData(defaultPhonePackData);
  initialData.settings.adminPassword = await hashPassword(defaultSettings.adminPassword);
  await sql`
    INSERT INTO phonepack_state (id, data)
    VALUES ('main', ${JSON.stringify(initialData)}::jsonb)
  `;
  return initialData;
}

async function verifyPassword(password: string) {
  const data = await readPhonePackData();
  const storedPassword = data.settings.adminPassword;
  return storedPassword === password || storedPassword === (await hashPassword(password));
}

export const getPhonePackDataServer = createServerFn({ method: "GET" }).handler(async () =>
  toPublicPhonePackData(await readPhonePackData()),
);

export const verifyAdminPasswordServer = createServerFn({ method: "POST" })
  .validator((input: PasswordInput) => input)
  .handler(async ({ data }) => verifyPassword(data.password));

export const savePhonePackDataServer = createServerFn({ method: "POST" })
  .validator((input: SaveInput) => input)
  .handler(async ({ data }) => {
    const currentData = await readPhonePackData();
    const passwordHash = await hashPassword(data.password);
    if (
      currentData.settings.adminPassword !== data.password &&
      currentData.settings.adminPassword !== passwordHash
    ) {
      throw new Error("Mot de passe administrateur incorrect.");
    }

    const nextData = clonePhonePackData(data.data);
    nextData.settings.adminPassword = data.data.settings.adminPassword
      ? await hashPassword(data.data.settings.adminPassword)
      : currentData.settings.adminPassword;

    const sql = getSql();
    await sql`
      UPDATE phonepack_state
      SET data = ${JSON.stringify(nextData)}::jsonb,
          updated_at = NOW()
      WHERE id = 'main'
    `;

    return toPublicPhonePackData(nextData);
  });

export const resetPhonePackDataServer = createServerFn({ method: "POST" })
  .validator((input: PasswordInput) => input)
  .handler(async ({ data }) => {
    if (!(await verifyPassword(data.password))) {
      throw new Error("Mot de passe administrateur incorrect.");
    }

    const initialData = clonePhonePackData(defaultPhonePackData);
    initialData.settings.adminPassword = await hashPassword(defaultSettings.adminPassword);
    const sql = getSql();
    await sql`
      UPDATE phonepack_state
      SET data = ${JSON.stringify(initialData)}::jsonb,
          updated_at = NOW()
      WHERE id = 'main'
    `;
    return toPublicPhonePackData(initialData);
  });
