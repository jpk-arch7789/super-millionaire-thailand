const CLIENT_ID_KEY = 'smt_client_id_v2';
const ACTIVE_ROOM_KEY = 'smt_active_room_v2';

export interface SavedRoomSession {
  roomCode: string;
  playerName: string;
  token: string;
  savedAt: number;
}

export function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'server-client';
  try {
    let id = window.localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
      window.localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return `u_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function saveActiveRoomSession(session: Omit<SavedRoomSession, 'savedAt'>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ACTIVE_ROOM_KEY,
      JSON.stringify({ ...session, savedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }
}

export function loadActiveRoomSession(): SavedRoomSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_ROOM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRoomSession;
    // Expire saved room after 6 hours
    if (Date.now() - parsed.savedAt > 6 * 60 * 60 * 1000) {
      clearActiveRoomSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveRoomSession() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ACTIVE_ROOM_KEY);
  } catch {
    // ignore
  }
}
