export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01";

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing NEXT_PUBLIC_SANITY_DATASET",
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const useCdn = process.env.NODE_ENV === "production";

/**
 * Mock mode lets the site run with no Sanity credentials.
 * Flip NEXT_PUBLIC_USE_MOCK_DATA to "false" once Sanity is provisioned.
 */
export const useMockData =
  process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false" || !projectId;

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    // In mock mode the Sanity client is never constructed, so an empty
    // string is safe here and keeps local dev working without credentials.
    if (process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false") {
      return "" as unknown as T;
    }
    throw new Error(errorMessage);
  }
  return v;
}
