// Import from @sanity/client directly, NOT next-sanity. next-sanity re-exports
// createClient alongside its client-component surface (live queries, visual
// editing), which webpack then hoists into the shared client chunk - costing
// every route ~60kB even though this module is only ever called server-side.
// Measured: shared First Load JS 148 kB -> 88.3 kB. See CLAUDE.md change log.
import { createClient, type SanityClient } from "@sanity/client";

import { apiVersion, dataset, projectId, useCdn, useMockData } from "@/sanity/env";

let client: SanityClient | null = null;

/**
 * Returns the Sanity client, or null when running in mock mode.
 * Callers in lib/queries.ts handle the null case by returning fixtures.
 */
export function getSanityClient(): SanityClient | null {
  if (useMockData) return null;
  if (!client) {
    client = createClient({ projectId, dataset, apiVersion, useCdn });
  }
  return client;
}
