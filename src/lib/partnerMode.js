// True when a game is served to a partner (B2B) app through the /provider-game
// host page. In partner mode our branded loading screens stay hidden so the
// partner app can show its own loading UI over the webview; in our own app
// nothing changes.
export const isPartnerMode = () =>
  typeof window !== 'undefined' &&
  window.location.pathname.toLowerCase() === '/provider-game';
