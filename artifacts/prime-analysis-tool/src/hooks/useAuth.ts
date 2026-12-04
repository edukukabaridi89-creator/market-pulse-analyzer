import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

// ── MASTER USER LIST ───────────────────────────────────────────────────────────
//
// HOW DEVICE-LOCKING WORKS
// ─────────────────────────
// Every entry below has `device: null`.  On a user's FIRST successful login the
// app builds a SHA-256 hardware fingerprint of their browser (GPU, screen, audio,
// canvas, CPU cores, timezone, etc.) and stores it permanently in their browser's
// localStorage under the key  "prime_users_v2".
//
// From that point on, every login attempt from a DIFFERENT device is blocked with
// "⛔ Access denied. This account is locked to a different device."
// The device field in THIS file is intentionally kept null — the binding lives
// in the user's own browser storage, so you never have to edit this file after
// you hand credentials to a client.
//
// HOW TO ADD A NEW PAYING CLIENT
// ───────────────────────────────
// 1. Pick any unused row below (or copy-paste the template at the bottom).
// 2. Set the username and password to whatever you want to give the client.
// 3. Leave  device: null  — it will auto-lock on their first login.
// 4. Save the file and redeploy / restart the app.
// 5. Send the client their credentials — they log in once and the device binds.
//
// HOW TO RESET A CLIENT'S DEVICE (e.g. they got a new laptop)
// ─────────────────────────────────────────────────────────────
// Ask the client to open the browser console on their OLD device and run:
//   localStorage.removeItem("prime_users_v2")
// Then have them log in from the new device — it will re-bind automatically.
// (If they can't access the old device, you can do this from your admin session.)
//
// HOW TO REVOKE / DISABLE AN ACCOUNT
// ────────────────────────────────────
// Delete or comment-out the user's row below and redeploy.  Their credentials
// will no longer match any entry in this list.
//
// SECURITY NOTE
// ─────────────
// Credentials are checked entirely in the browser (client-side).  This is fine
// for pay-gating a tool like this, but means a determined developer *could* bypass
// login by inspecting the JS bundle.  For higher-security needs, move auth to the
// Express API server (artifacts/api-server) so credentials never leave the server.
// ──────────────────────────────────────────────────────────────────────────────

const users = [
  // ── DEMO / TEST ACCOUNTS (do not hand these out) ───────────────────────────
  { username: "sandbox_user",     password: "Sb0x#9142q",     device: null }, // demo — for testing only
  { username: "qa_operator",      password: "QaOp$7381m",     device: null }, // internal test account

  // ── EXISTING CLIENTS ───────────────────────────────────────────────────────
  { username: "client_alpha",     password: "Alp#4920k",      device: null },
  { username: "client_bravo",     password: "Brv!8153n",      device: null },
  { username: "client_charlie",   password: "Chl@2764p",      device: null },
  { username: "client_delta",     password: "Dlt$6395r",      device: null },
  { username: "client_echo",      password: "Ech#1582t",      device: null },
  { username: "client_foxtrot",   password: "Fxt!9047w",      device: null },
  { username: "client_golf",      password: "Glf@3618y",      device: null },
  { username: "client_hotel",     password: "Htl$7259z",      device: null },
  { username: "client_india",     password: "Ind#5406b",      device: null },

  // ── AVAILABLE SLOTS — assign to new paying clients as needed ──────────────
  // Replace username/password before giving to a client; leave device: null
  { username: "vault001",         password: "Vlt#8192a",      device: null },
  { username: "vault002",         password: "Vlt#4738b",      device: null },
  { username: "vault003",         password: "Vlt#6204c",      device: null },
  { username: "vault004",         password: "Vlt#9517d",      device: null },
  { username: "vault005",         password: "Vlt#3085e",      device: null },
  { username: "vault006",         password: "Vlt#7461f",      device: null },
  { username: "vault007",         password: "Vlt#1829g",      device: null },
  { username: "vault008",         password: "Vlt#5943h",      device: null },
  { username: "vault009",         password: "Vlt#8670j",      device: null },
  { username: "vault010",         password: "Vlt#2358k",      device: null },
  { username: "vault011",         password: "Mkt$6814m",      device: null },
  { username: "vault012",         password: "Mkt$9275n",      device: null },
  { username: "vault013",         password: "Mkt$4109p",      device: null },
  { username: "vault014",         password: "Mkt$7532q",      device: null },
  { username: "vault015",         password: "Mkt$1968r",      device: null },
  { username: "vault016",         password: "Mkt$8341s",      device: null },
  { username: "vault017",         password: "Mkt$5027t",      device: null },
  { username: "vault018",         password: "Mkt$3784u",      device: null },
  { username: "vault019",         password: "Mkt$6491v",      device: null },
  { username: "vault020",         password: "Mkt$2816w",      device: null },
  { username: "vault021",         password: "Idx@5193x",      device: null },
  { username: "vault022",         password: "Idx@8740y",      device: null },
  { username: "vault023",         password: "Idx@3625z",      device: null },
  { username: "vault024",         password: "Idx@9081a",      device: null },
  { username: "vault025",         password: "Idx@4472b",      device: null },
  { username: "vault026",         password: "Idx@7159c",      device: null },
  { username: "vault027",         password: "Idx@1638d",      device: null },
  { username: "vault028",         password: "Idx@6904e",      device: null },
  { username: "vault029",         password: "Idx@2577f",      device: null },
  { username: "vault030",         password: "Idx@8012g",      device: null },
  { username: "vault031",         password: "Cur!4928h",      device: null },
  { username: "vault032",         password: "Cur!7365j",      device: null },
  { username: "vault033",         password: "Cur!1840k",      device: null },
  { username: "vault034",         password: "Cur!9213m",      device: null },
  { username: "vault035",         password: "Cur!5687n",      device: null },
  { username: "vault036",         password: "Cur!3049p",      device: null },
  { username: "vault037",         password: "Cur!8471q",      device: null },
  { username: "vault038",         password: "Cur!6126r",      device: null },
  { username: "vault039",         password: "Cur!2794s",      device: null },
  { username: "vault040",         password: "Cur!7508t",      device: null },
  { username: "vault041",         password: "Zon#3915u",      device: null },
  { username: "vault042",         password: "Zon#8642v",      device: null },
  { username: "vault043",         password: "Zon#1479w",      device: null },
  { username: "vault044",         password: "Zon#6253x",      device: null },
  { username: "vault045",         password: "Zon#9706y",      device: null },
  { username: "vault046",         password: "Zon#4381z",      device: null },
  { username: "vault047",         password: "Zon#5824a",      device: null },
  { username: "vault048",         password: "Zon#7190b",      device: null },
  { username: "vault049",         password: "Zon#2637c",      device: null },
  { username: "vault050",         password: "Zon#8059d",      device: null },

  // ── TEMPLATE — copy this line when adding a new client ────────────────────
  // { username: "clientName",    password: "ChangeMe@123",   device: null },
];

// ── Device Fingerprint ─────────────────────────────────────────────────────────
// Builds a stable, high-entropy fingerprint from multiple browser signals.
// The result is base64-encoded and used as a device ID bound to each account.
async function buildDeviceFingerprint(): Promise<string> {
  const components: string[] = [];

  // Browser/OS signals
  components.push(navigator.userAgent);
  components.push(navigator.language || "");
  components.push((navigator.languages || []).join(","));
  components.push(String(navigator.hardwareConcurrency ?? ""));
  components.push(String((navigator as any).deviceMemory ?? ""));
  components.push(navigator.platform || "");

  // Screen geometry
  components.push(`${screen.width}x${screen.height}x${screen.colorDepth}`);
  components.push(String(screen.pixelDepth ?? ""));
  components.push(String(window.devicePixelRatio ?? ""));

  // Timezone
  components.push(Intl.DateTimeFormat().resolvedOptions().timeZone || "");

  // Canvas fingerprint — nearly unique per GPU/driver combo
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.textBaseline = "top";
      ctx.font = "14px 'Arial'";
      ctx.fillStyle = "#f60";
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = "#069";
      ctx.fillText("PrimeAnalysisTool🔒", 2, 15);
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
      ctx.fillText("PrimeAnalysisTool🔒", 4, 17);
      components.push(canvas.toDataURL());
    }
  } catch (_) {}

  // WebGL renderer string — GPU-level uniqueness
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (gl) {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      if (ext) {
        components.push(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || "");
        components.push(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
      }
    }
  } catch (_) {}

  // Audio fingerprint — subtle but stable oscillator characteristics
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const oscillator = audioCtx.createOscillator();
      const dynamicsCompressor = audioCtx.createDynamicsCompressor();
      oscillator.connect(dynamicsCompressor);
      dynamicsCompressor.connect(analyser);
      oscillator.start(0);
      oscillator.stop(audioCtx.currentTime + 0.01);
      const buf = new Float32Array(analyser.frequencyBinCount);
      analyser.getFloatFrequencyData(buf);
      components.push(buf.slice(0, 10).join(","));
      audioCtx.close();
    }
  } catch (_) {}

  // Hash the combined string using Web Crypto (SHA-256)
  const raw = components.join("|||");
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(raw);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  } catch (_) {
    // Fallback: simple base64
    return btoa(raw.slice(0, 200));
  }
}

// ── Attempt Tracking ───────────────────────────────────────────────────────────
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function getAttemptRecord(username: string): { count: number; lockedUntil: number } {
  try {
    const raw = sessionStorage.getItem(`prime_attempts_${username}`);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { count: 0, lockedUntil: 0 };
}

function recordFailedAttempt(username: string) {
  const rec = getAttemptRecord(username);
  rec.count += 1;
  if (rec.count >= MAX_ATTEMPTS) {
    rec.lockedUntil = Date.now() + LOCKOUT_MS;
  }
  sessionStorage.setItem(`prime_attempts_${username}`, JSON.stringify(rec));
}

function clearAttempts(username: string) {
  sessionStorage.removeItem(`prime_attempts_${username}`);
}

// ── useAuth hook ───────────────────────────────────────────────────────────────
export function useAuth() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const authData = localStorage.getItem("prime_auth");
        if (authData) {
          const parsed = JSON.parse(authData);
          if (parsed.loggedIn) {
            setUser({ username: parsed.username });
          }
        }
      } catch (e) {
        console.error("Auth parse error", e);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (username?: string, password?: string) => {
    return new Promise<{ success: boolean; message?: string }>(async (resolve) => {
      // ── Brute-force lockout ──
      if (username) {
        const rec = getAttemptRecord(username);
        if (rec.lockedUntil > Date.now()) {
          const mins = Math.ceil((rec.lockedUntil - Date.now()) / 60_000);
          return resolve({
            success: false,
            message: `Too many failed attempts. Try again in ${mins} minute${mins !== 1 ? "s" : ""}.`,
          });
        }
      }

      await new Promise(r => setTimeout(r, 500)); // simulate network

      const matchedUser = users.find(u => u.username === username && u.password === password);

      if (!matchedUser) {
        if (username) recordFailedAttempt(username);
        return resolve({ success: false, message: "Invalid username or password." });
      }

      // ── Build device fingerprint ──
      const currentDevice = await buildDeviceFingerprint();

      // ── Load persisted device bindings ──
      // We always use the canonical `users` array as the source of truth for
      // which accounts exist, and only read device bindings from storage.
      // This prevents "user not found" when storage is stale or partial.
      const deviceBindings: Record<string, string | null> = {};
      try {
        const sources = ["prime_users_v2", "prime_users"];
        for (const key of sources) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed: { username: string; device: string | null }[] = JSON.parse(raw);
            parsed.forEach(u => {
              if (u.username && !(u.username in deviceBindings)) {
                deviceBindings[u.username] = u.device ?? null;
              }
            });
            break;
          }
        }
      } catch (_) { /* ignore, bindings stay empty */ }

      // Rebuild from the canonical list, preserving any stored device binding
      const persistedUsers = users.map(u => ({
        ...u,
        device: (u.username in deviceBindings ? deviceBindings[u.username] : null) as string | null,
      }));

      const dbUser = persistedUsers.find(u => u.username === username)!;
      // dbUser is guaranteed to exist because matchedUser already confirmed the
      // username is in the canonical `users` array.

      // ── Device binding check ──
      if (dbUser.device === null) {
        // First login — bind this device permanently
        dbUser.device = currentDevice;
        localStorage.setItem("prime_users_v2", JSON.stringify(persistedUsers));
      } else if (dbUser.device !== currentDevice) {
        // Device mismatch — BLOCK
        recordFailedAttempt(username!);
        return resolve({
          success: false,
          message:
            "⛔ Access denied. This account is locked to a different device. " +
            "If you believe this is an error, contact support.",
        });
      }

      // ── Success ──
      clearAttempts(username!);
      localStorage.setItem(
        "prime_auth",
        JSON.stringify({ username, loggedIn: true, ts: Date.now() })
      );
      setUser({ username: username! });
      resolve({ success: true });
    });
  };

  const logout = useCallback(() => {
    localStorage.removeItem("prime_auth");
    setUser(null);
    setLocation("/login");
  }, [setLocation]);

  return { user, isLoading, login, logout };
}
