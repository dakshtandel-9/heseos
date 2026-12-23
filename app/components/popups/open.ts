export type PopupKind = 'demo' | 'call';
export const POPUP_EVENT = 'heseos:popup';
// Opens a lead pop-up from any button; LeadPopups, in the site layout, listens for it.
export const openPopup = (kind: PopupKind) => window.dispatchEvent(new CustomEvent<PopupKind>(POPUP_EVENT, { detail: kind }));
