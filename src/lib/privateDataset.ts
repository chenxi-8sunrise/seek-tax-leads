import type { ContactRecord, Enterprise } from "../types";

interface PrivateContactEntry {
  enterpriseId: string;
  contact: ContactRecord;
}

function isPrivateContactEntry(value: unknown): value is PrivateContactEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<PrivateContactEntry>;
  return Boolean(
    entry.enterpriseId &&
      entry.contact?.id &&
      entry.contact.maskedValue &&
      Array.isArray(entry.contact.sources),
  );
}

export async function loadLocalPrivateContacts(): Promise<PrivateContactEntry[]> {
  if (import.meta.env.VITE_ENABLE_PRIVATE_DATASET !== "true") return [];
  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}data/private/contacts.private.json`,
      { cache: "no-store" },
    );
    if (!response.ok) return [];
    const value: unknown = await response.json();
    return Array.isArray(value) ? value.filter(isPrivateContactEntry) : [];
  } catch {
    return [];
  }
}

export function mergePrivateContacts(
  enterprises: Enterprise[],
  entries: PrivateContactEntry[],
): Enterprise[] {
  if (!entries.length) return enterprises;
  const grouped = new Map<string, ContactRecord[]>();
  entries.forEach(({ enterpriseId, contact }) => {
    grouped.set(enterpriseId, [...(grouped.get(enterpriseId) ?? []), contact]);
  });
  return enterprises.map((enterprise) => {
    const contacts = grouped.get(enterprise.id);
    return contacts ? { ...enterprise, contacts: [...enterprise.contacts, ...contacts] } : enterprise;
  });
}
