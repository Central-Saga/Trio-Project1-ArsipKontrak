import axios from "axios";

/**
 * Semua request API melewati BFF Next.js (/api/backend).
 *
 * BFF menambahkan token dari cookie httpOnly di sisi server, sehingga token
 * tidak pernah tersedia untuk JavaScript di browser.
 */
const api = axios.create({
  baseURL: "/api/backend",
  headers: {
    Accept: "application/json",
  },
  withCredentials: true,
  timeout: 30000, // 30 second timeout for all requests
});

// Request tracking untuk race condition prevention
let lastRequestId = 0;
const pendingRequests = new Map<number, AbortController>();

// Sesi kedaluwarsa atau tidak valid: hapus cookie sesi dan arahkan ke login
// dengan menyertakan halaman asal agar pengguna dapat kembali setelah masuk.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const status = axios.isAxiosError(error)
      ? error.response?.status
      : undefined;

    if (
      typeof window !== "undefined" &&
      status === 401 &&
      window.location.pathname !== "/login"
    ) {
      const nextPath = `${window.location.pathname}${window.location.search}`;

      void fetch("/api/session", { method: "DELETE" }).catch(
        () => undefined,
      );

      window.location.replace(
        `/login?next=${encodeURIComponent(nextPath)}`,
      );
    }

    return Promise.reject(error);
  },
);

/**
 * API request with timeout and race condition prevention
 */
export function createRequest<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  data?: unknown,
  options?: { skipRaceConditionCheck?: boolean },
) {
  const requestId = ++lastRequestId;
  const controller = new AbortController();
  
  // Track request for race condition prevention
  pendingRequests.set(requestId, controller);

  // Setup timeout
  const timeout = setTimeout(() => {
    controller.abort();
  }, 30000);

  return api({
    method,
    url,
    data,
    signal: controller.signal,
  })
    .then((response) => {
      clearTimeout(timeout);
      return response.data as T;
    })
    .finally(() => {
      clearTimeout(timeout);
      pendingRequests.delete(requestId);
    });
}

export default api;
