#!/usr/bin/env node

/**
 * Utility script to generate password hashes for seeding demo users
 * Usage: node generate-hash.js <password>
 * Example: node generate-hash.js demo123
 */

const { randomBytes, scryptSync } = require("crypto");

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const password = process.argv[2] || "demo123";
const hash = hashPassword(password);

console.log(`\nPassword Hash Generator\n${"=".repeat(50)}`);
console.log(`Password: ${password}`);
console.log(`Hash: ${hash}`);
console.log(`\nCopy the hash above and use in migration file\n`);
