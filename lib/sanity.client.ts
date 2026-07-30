import { createClient, type SanityClient } from "next-sanity";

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
