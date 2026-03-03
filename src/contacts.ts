import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

export type Contact = { name: string; chatId: number }
type ContactStore = Record<string, number>

const CONTACTS_PATH = path.join(os.homedir(), '.telegram-cli', 'contacts.json')

export async function readContacts(): Promise<ContactStore> {
  try {
    const raw = await fs.readFile(CONTACTS_PATH, 'utf8')
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as ContactStore
  } catch {
    return {}
  }
}

export async function writeContacts(store: ContactStore): Promise<void> {
  await fs.mkdir(path.dirname(CONTACTS_PATH), { recursive: true })
  await fs.writeFile(CONTACTS_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8')
}

export async function addContact(name: string, chatId: number): Promise<ContactStore> {
  const store = await readContacts()
  store[name] = chatId
  await writeContacts(store)
  return store
}

export async function removeContact(name: string): Promise<{ removed: boolean; store: ContactStore }> {
  const store = await readContacts()
  const removed = name in store
  delete store[name]
  if (removed) await writeContacts(store)
  return { removed, store }
}

export async function resolveChat(nameOrId: string): Promise<number | null> {
  const asNum = Number(nameOrId)
  if (!Number.isNaN(asNum) && Number.isInteger(asNum)) return asNum

  const store = await readContacts()
  return store[nameOrId] ?? null
}

export function getContactsPath(): string {
  return CONTACTS_PATH
}
