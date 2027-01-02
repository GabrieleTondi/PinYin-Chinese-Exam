import { isPortableMode } from './storage';

const GITHUB_REPO = 'GabrieleTondi/PinYin-Chinese-Exam';
const GITHUB_LATEST_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const PORTABLE_ASSET_NAME = 'PinyinStudio-Portable-Offline.zip';

export const CURRENT_VERSION: string =
  typeof __APP_VERSION__ === 'string' && __APP_VERSION__.trim()
    ? __APP_VERSION__.trim()
    : 'v1.1.0';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'available'
  | 'updating'
  | 'offline'
  | 'error';

export type UpdateMode = 'portable' | 'web' | 'dev';

export interface UpdateInfo {
  status: UpdateStatus;
  mode: UpdateMode;
  currentVersion: string;
  latestVersion: string | null;
  releaseUrl: string;
  canSelfUpdate: boolean;
  error: string | null;
}

export function createInitialUpdateInfo(): UpdateInfo {
  return {
    status: 'idle',
    mode: isPortableMode() ? 'portable' : import.meta.env.PROD ? 'web' : 'dev',
    currentVersion: CURRENT_VERSION,
    latestVersion: null,
    releaseUrl: GITHUB_RELEASES_URL,
    canSelfUpdate: false,
    error: null,
  };
}

function parseSemver(raw: string | null | undefined): [number, number, number] | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^[vV]/, '').split(/[-+]/)[0];
  const m = cleaned.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/**
 * Compares two semver strings (with optional leading 'v').
 * Returns >0 if a > b, <0 if a < b, 0 if equal or either input is non-semver
 * (so non-semver tags like "portable-latest" never false-trigger an update).
 */
export function compareSemver(a: string | null | undefined, b: string | null | undefined): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

interface GithubReleaseResponse {
  tag_name?: string;
  html_url?: string;
  assets?: Array<{ name?: string; browser_download_url?: string }>;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: ctrl.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchGithubLatest(): Promise<{
  tag: string | null;
  releaseUrl: string;
  hasPortableAsset: boolean;
}> {
  const data = await fetchJsonWithTimeout<GithubReleaseResponse>(GITHUB_LATEST_API, 5000);
  const tag = typeof data.tag_name === 'string' && data.tag_name.trim() ? data.tag_name.trim() : null;
  const releaseUrl =
    typeof data.html_url === 'string' && data.html_url.startsWith(`https://github.com/${GITHUB_REPO}/`)
      ? data.html_url
      : GITHUB_RELEASES_URL;
  const hasPortableAsset = Array.isArray(data.assets)
    ? data.assets.some(
        (a) =>
          a.name === PORTABLE_ASSET_NAME &&
          typeof a.browser_download_url === 'string' &&
          a.browser_download_url.startsWith(`https://github.com/${GITHUB_REPO}/releases/download/`),
      )
    : false;
  return { tag, releaseUrl, hasPortableAsset };
}

export async function checkForUpdate(): Promise<UpdateInfo> {
  const portable = isPortableMode();

  // 1. Portable Offline mode (served by server-win.ps1 / server-unix.py)
  if (portable) {
    let canSelfUpdate = false;
    try {
      const ping = await fetchJsonWithTimeout<{ ok?: boolean; canSelfUpdate?: boolean }>('./api/ping', 3000);
      canSelfUpdate = Boolean(ping.ok && ping.canSelfUpdate);
    } catch {
      return {
        status: 'offline',
        mode: 'portable',
        currentVersion: CURRENT_VERSION,
        latestVersion: null,
        releaseUrl: GITHUB_RELEASES_URL,
        canSelfUpdate: false,
        error: null,
      };
    }

    if (!canSelfUpdate) {
      // Older portable launcher without /api/update/* endpoints — fall back to direct GH check
      try {
        const gh = await fetchGithubLatest();
        if (gh.tag && compareSemver(gh.tag, CURRENT_VERSION) > 0) {
          return {
            status: 'available',
            mode: 'portable',
            currentVersion: CURRENT_VERSION,
            latestVersion: gh.tag,
            releaseUrl: gh.releaseUrl,
            canSelfUpdate: false,
            error: null,
          };
        }
        return {
          status: 'up-to-date',
          mode: 'portable',
          currentVersion: CURRENT_VERSION,
          latestVersion: gh.tag,
          releaseUrl: gh.releaseUrl,
          canSelfUpdate: false,
          error: null,
        };
      } catch {
        return {
          status: 'offline',
          mode: 'portable',
          currentVersion: CURRENT_VERSION,
          latestVersion: null,
          releaseUrl: GITHUB_RELEASES_URL,
          canSelfUpdate: false,
          error: null,
        };
      }
    }

    try {
      const data = await fetchJsonWithTimeout<{
        ok?: boolean;
        offline?: boolean;
        currentVersion?: string | null;
        latestVersion?: string | null;
        hasAsset?: boolean;
        releaseUrl?: string | null;
      }>('./api/update/check', 8000);

      const curVer =
        typeof data.currentVersion === 'string' && data.currentVersion.trim()
          ? data.currentVersion.trim()
          : CURRENT_VERSION;
      const relUrl =
        typeof data.releaseUrl === 'string' &&
        data.releaseUrl.startsWith(`https://github.com/${GITHUB_REPO}/`)
          ? data.releaseUrl
          : GITHUB_RELEASES_URL;

      if (!data.ok || data.offline) {
        return {
          status: 'offline',
          mode: 'portable',
          currentVersion: curVer,
          latestVersion: null,
          releaseUrl: relUrl,
          canSelfUpdate: true,
          error: null,
        };
      }

      const latest =
        typeof data.latestVersion === 'string' && data.latestVersion.trim()
          ? data.latestVersion.trim()
          : null;
      const isNewer = Boolean(latest && compareSemver(latest, curVer) > 0);
      const hasAsset = Boolean(data.hasAsset);

      if (isNewer && hasAsset) {
        return {
          status: 'available',
          mode: 'portable',
          currentVersion: curVer,
          latestVersion: latest,
          releaseUrl: relUrl,
          canSelfUpdate: true,
          error: null,
        };
      }

      return {
        status: 'up-to-date',
        mode: 'portable',
        currentVersion: curVer,
        latestVersion: latest,
        releaseUrl: relUrl,
        canSelfUpdate: true,
        error: null,
      };
    } catch {
      return {
        status: 'offline',
        mode: 'portable',
        currentVersion: CURRENT_VERSION,
        latestVersion: null,
        releaseUrl: GITHUB_RELEASES_URL,
        canSelfUpdate: true,
        error: null,
      };
    }
  }

  // 2. Web / GitHub Pages (production build)
  if (import.meta.env.PROD) {
    const [liveRes, ghRes] = await Promise.allSettled([
      fetchJsonWithTimeout<{ version?: string }>(`./version.json?t=${Date.now()}`, 5000),
      fetchGithubLatest(),
    ]);

    const liveVersion =
      liveRes.status === 'fulfilled' &&
      typeof liveRes.value.version === 'string' &&
      liveRes.value.version.trim()
        ? liveRes.value.version.trim()
        : null;
    const ghLatest = ghRes.status === 'fulfilled' ? ghRes.value.tag : null;
    const releaseUrl = ghRes.status === 'fulfilled' ? ghRes.value.releaseUrl : GITHUB_RELEASES_URL;

    if (liveVersion && compareSemver(liveVersion, CURRENT_VERSION) > 0) {
      return {
        status: 'available',
        mode: 'web',
        currentVersion: CURRENT_VERSION,
        latestVersion: liveVersion,
        releaseUrl,
        canSelfUpdate: true,
        error: null,
      };
    }

    if (ghLatest && compareSemver(ghLatest, CURRENT_VERSION) > 0) {
      return {
        status: 'available',
        mode: 'web',
        currentVersion: CURRENT_VERSION,
        latestVersion: ghLatest,
        releaseUrl,
        canSelfUpdate: false,
        error: null,
      };
    }

    if (liveRes.status === 'rejected' && ghRes.status === 'rejected') {
      return {
        status: 'offline',
        mode: 'web',
        currentVersion: CURRENT_VERSION,
        latestVersion: null,
        releaseUrl: GITHUB_RELEASES_URL,
        canSelfUpdate: false,
        error: null,
      };
    }

    return {
      status: 'up-to-date',
      mode: 'web',
      currentVersion: CURRENT_VERSION,
      latestVersion: liveVersion ?? ghLatest,
      releaseUrl,
      canSelfUpdate: false,
      error: null,
    };
  }

  // 3. Dev mode
  try {
    const gh = await fetchGithubLatest();
    if (gh.tag && compareSemver(gh.tag, CURRENT_VERSION) > 0) {
      return {
        status: 'available',
        mode: 'dev',
        currentVersion: CURRENT_VERSION,
        latestVersion: gh.tag,
        releaseUrl: gh.releaseUrl,
        canSelfUpdate: false,
        error: null,
      };
    }
    return {
      status: 'up-to-date',
      mode: 'dev',
      currentVersion: CURRENT_VERSION,
      latestVersion: gh.tag,
      releaseUrl: gh.releaseUrl,
      canSelfUpdate: false,
      error: null,
    };
  } catch {
    return {
      status: 'offline',
      mode: 'dev',
      currentVersion: CURRENT_VERSION,
      latestVersion: null,
      releaseUrl: GITHUB_RELEASES_URL,
      canSelfUpdate: false,
      error: null,
    };
  }
}

async function clearCachesAndReload(): Promise<void> {
  if ('caches' in window) {
    try {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((k) => window.caches.delete(k)));
    } catch {
      // ignore cache errors
    }
  }
  if ('serviceWorker' in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (reg) => {
          try {
            await reg.update();
          } catch {
            // ignore
          }
          try {
            await reg.unregister();
          } catch {
            // ignore
          }
        }),
      );
    } catch {
      // ignore SW errors
    }
  }
  window.location.reload();
}

export async function applyUpdate(info: UpdateInfo): Promise<{ ok: boolean; error?: string }> {
  if (info.mode === 'portable' && info.canSelfUpdate) {
    try {
      const res = await fetch('./api/update/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        return { ok: false, error: json.error || `HTTP ${res.status}` };
      }
      await clearCachesAndReload();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  }

  if (info.mode === 'web' && info.canSelfUpdate) {
    await clearCachesAndReload();
    return { ok: true };
  }

  window.open(info.releaseUrl, '_blank', 'noopener,noreferrer');
  return { ok: true };
}
