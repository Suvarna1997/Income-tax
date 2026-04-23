// File-based user store. Replace with real DB later.
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const PROFILES_FILE = path.join(DATA_DIR, "profiles.json");

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, "[]");
  if (!fs.existsSync(PROFILES_FILE)) fs.writeFileSync(PROFILES_FILE, "{}");
}

function readUsers() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  } catch {
    return [];
  }
}
function writeUsers(users) {
  ensure();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}
function readProfiles() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(PROFILES_FILE, "utf8"));
  } catch {
    return {};
  }
}
function writeProfiles(profiles) {
  ensure();
  fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2));
}

export function findUserByEmail(email) {
  const users = readUsers();
  return users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
}

export function findUserById(id) {
  return readUsers().find((u) => u.id === id);
}

export function createUser({ id, name, email, passwordHash }) {
  const users = readUsers();
  users.push({ id, name, email, passwordHash, created_at: new Date().toISOString() });
  writeUsers(users);
}

export function getProfile(userId) {
  const profiles = readProfiles();
  return profiles[userId] || null;
}

export function saveProfile(userId, data) {
  const profiles = readProfiles();
  profiles[userId] = { ...(profiles[userId] || {}), ...data, updated_at: new Date().toISOString() };
  writeProfiles(profiles);
  return profiles[userId];
}
