#!/usr/bin/env node
/**
 * Create the initial Admin (or Manager) staff account in MongoDB.
 *
 * Interactive usage:
 *   node scripts/create-admin.mjs
 *
 * Non-interactive usage (CI / hosting shell):
 *   ADMIN_EMAIL="admin@example.com" ADMIN_NAME="Store Admin" ADMIN_PASSCODE="your-strong-passcode" node scripts/create-admin.mjs
 *
 * Optional flags / env:
 *   --reset                Overwrite an existing account for the selected role
 *   STAFF_ROLE=manager     Create/reset the manager account instead of admin
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import mongoose from 'mongoose';

function loadEnvFile(filename) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function hashPasscode(passcode) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const StaffCredentialSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['admin', 'manager'],
      required: true,
      unique: true,
    },
    email: { type: String, required: true },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true },
    salt: { type: String, required: true },
  },
  { timestamps: true }
);

const StaffCredentialModel =
  mongoose.models.StaffCredential ||
  mongoose.model('StaffCredential', StaffCredentialSchema);

async function main() {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  const args = new Set(process.argv.slice(2));
  const shouldReset = args.has('--reset') || args.has('--force');

  const roleInput = (process.env.STAFF_ROLE || 'admin').trim().toLowerCase();
  if (roleInput !== 'admin' && roleInput !== 'manager') {
    console.error('Error: STAFF_ROLE must be "admin" or "manager".');
    process.exitCode = 1;
    return;
  }
  const role = roleInput;

  const mongoUri = process.env.MONGODB_URI?.trim();
  if (
    !mongoUri ||
    (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://'))
  ) {
    console.error(
      'Error: MONGODB_URI is missing or invalid. Set it in .env.local, .env, or the environment before running this script.'
    );
    process.exitCode = 1;
    return;
  }

  let email = (
    role === 'admin' ? process.env.ADMIN_EMAIL : process.env.MANAGER_EMAIL
  )?.trim();
  let name = (
    role === 'admin' ? process.env.ADMIN_NAME : process.env.MANAGER_NAME
  )?.trim();
  let passcode =
    role === 'admin' ? process.env.ADMIN_PASSCODE : process.env.MANAGER_PASSCODE;

  const needsPrompt = !email || !name || !passcode;
  if (needsPrompt) {
    if (!input.isTTY) {
      console.error(
        `Error: Missing required env vars for non-interactive mode (${
          role === 'admin'
            ? 'ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSCODE'
            : 'MANAGER_EMAIL, MANAGER_NAME, MANAGER_PASSCODE'
        }).`
      );
      process.exitCode = 1;
      return;
    }

    const rl = createInterface({ input, output });
    try {
      const label = role === 'admin' ? 'Admin' : 'Manager';
      if (!name) {
        name = (await rl.question(`${label} name (default: Store ${label}): `)).trim();
        if (!name) name = `Store ${label}`;
      }
      if (!email) {
        email = (await rl.question(`${label} email: `)).trim();
      }
      if (!passcode) {
        passcode = await rl.question(`${label} passcode (min 6 characters): `);
      }
    } finally {
      rl.close();
    }
  }

  email = (email || '').trim().toLowerCase();
  name = (name || '').trim();
  passcode = passcode || '';

  if (!isValidEmail(email)) {
    console.error('Error: Please provide a valid email address.');
    process.exitCode = 1;
    return;
  }
  if (name.length < 2 || name.length > 80) {
    console.error('Error: Name must be between 2 and 80 characters.');
    process.exitCode = 1;
    return;
  }
  if (passcode.length < 6 || passcode.length > 120) {
    console.error('Error: Passcode must be between 6 and 120 characters.');
    process.exitCode = 1;
    return;
  }

  await mongoose.connect(mongoUri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    const existing = await StaffCredentialModel.findOne({ role }).lean();
    if (existing && !shouldReset) {
      console.error(
        `A "${role}" account already exists (${existing.email}). Re-run with --reset to overwrite its credentials.`
      );
      process.exitCode = 1;
      return;
    }

    const otherRole = role === 'admin' ? 'manager' : 'admin';
    const otherAccount = await StaffCredentialModel.findOne({
      role: otherRole,
    }).lean();
    if (otherAccount && String(otherAccount.email).toLowerCase() === email) {
      console.error(
        `Error: Email "${email}" is already assigned to the "${otherRole}" account. Use a different email.`
      );
      process.exitCode = 1;
      return;
    }

    const { salt, hash } = hashPasscode(passcode);

    await StaffCredentialModel.findOneAndUpdate(
      { role },
      {
        $set: {
          role,
          email,
          name,
          passwordHash: hash,
          salt,
        },
      },
      { upsert: true, new: true }
    );

    console.log(
      `Success: ${role} account ${
        existing ? 'updated' : 'created'
      } for "${email}". You can now sign in at /admin.`
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to create staff account:', err?.message || err);
  process.exitCode = 1;
});
