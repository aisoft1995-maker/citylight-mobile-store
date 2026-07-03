// Runtime environment flags. Read once at module load.
//
// USE_MOCK: when true the SPA is fully self-contained (seeded cart, static
// tracking, no network). Defaults to true so a fresh checkout / missing env
// never accidentally fires live requests. Set VITE_USE_MOCK=false to wire the
// real backend.
export const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false'

// Base origin for the API. Empty string → same-origin, i.e. the Vite dev proxy
// (or a reverse proxy in prod) serves `/api`. Set VITE_API_URL to point at a
// different host.
export const API_URL = import.meta.env.VITE_API_URL || ''
