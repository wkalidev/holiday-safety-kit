import { useSyncExternalStore } from "react";

export type Contact = { name: string; phone: string };
export type Card = { word: string; own: boolean; count: 2 | 3; family: string; contacts: Contact[] };

const blank: Card = { word: "", own: false, count: 2, family: "", contacts: [{ name: "", phone: "" }] };

/**
 * The card lives in this variable and nowhere else. It survives a change of language,
 * and disappears when the page is refreshed or closed.
 */
let card = blank;
const listeners = new Set<() => void>();

export function updateCard(change: Partial<Card>) {
  card = { ...card, ...change };
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useCard = () => useSyncExternalStore(subscribe, () => card, () => blank);

export const filledContacts = (contacts: Contact[]) =>
  contacts
    .map(({ name, phone }) => ({ name: name.trim(), phone: phone.trim() }))
    .filter(({ phone }) => phone);
