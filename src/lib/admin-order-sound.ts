const STORAGE_KEY = "nasr1_admin_order_sound_enabled";

let audioContext: AudioContext | null = null;

function browserStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isAdminOrderSoundEnabled(): boolean {
  return browserStorage()?.getItem(STORAGE_KEY) === "on";
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (audioContext && audioContext.state !== "closed") return audioContext;
    const Constructor = window.AudioContext;
    if (!Constructor) return null;
    audioContext = new Constructor();
    return audioContext;
  } catch {
    return null;
  }
}

/** Store an explicit local preference. Sound is disabled until staff opts in. */
export function setAdminOrderSoundEnabled(enabled: boolean): void {
  const storage = browserStorage();
  try {
    storage?.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Browser storage may be disabled; the setting remains non-critical.
  }

  if (enabled) {
    const context = getAudioContext();
    if (context?.state === "suspended") {
      void context.resume().catch(() => undefined);
    }
  }
}

/** Short two-tone chime used only for a newly inserted order event. */
export function playAdminNewOrderChime(): void {
  if (!isAdminOrderSoundEnabled()) return;

  const context = getAudioContext();
  if (!context) return;
  if (context.state !== "running") {
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    return;
  }

  try {
    const startAt = context.currentTime;
    [880, 1174].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = startAt + index * 0.16;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.12, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.14);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.16);
    });
  } catch {
    // Audio is optional and must never interrupt order notifications.
  }
}
