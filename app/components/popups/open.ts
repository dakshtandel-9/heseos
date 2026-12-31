export type PopupKind = 'demo' | 'call';

// What the visitor has already seen. A closed pop-up stays away for a week, and sending either form turns both off.
type Seen = Partial<Record<PopupKind, number>> & { sent?: boolean };
const REST = 7 * 24 * 60 * 60 * 1000, KEY = 'heseos-popups';
export const read = (): Seen => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Seen; } catch { return {}; } };
export const save = (next: Seen) => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...next })); } catch { /* storage blocked: the pop-ups simply aren't remembered */ } };
export const due = (kind: PopupKind) => { const seen = read(); return !seen.sent && Date.now() - (seen[kind] ?? 0) > REST; };

export const POPUP_EVENT = 'heseos:popup';
// Opens a lead pop-up from any button; LeadPopups, in the site layout, listens for it.
export const openPopup = (kind: PopupKind) => window.dispatchEvent(new CustomEvent<PopupKind>(POPUP_EVENT, { detail: kind }));
