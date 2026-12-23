import { inMemory } from "./memory";

export type Contact = { name: string; phone: string };
export type Card = { word: string; own: boolean; count: 2 | 3; family: string; contacts: Contact[] };

const card = inMemory<Card>({ word: "", own: false, count: 2, family: "", contacts: [{ name: "", phone: "" }] });

export const updateCard = card.update;
export const useCard = card.use;

export const filledContacts = (contacts: Contact[]) =>
  contacts
    .map(({ name, phone }) => ({ name: name.trim(), phone: phone.trim() }))
    .filter(({ phone }) => phone);
