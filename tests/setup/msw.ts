/**
 * MSW (Mock Service Worker) setup for unit tests.
 * 
 * This module should be imported by unit test files that need HTTP mocking.
 * Integration tests should NOT import this module.
 * 
 * Usage in unit tests:
 *   import { server, http, HttpResponse } from "../setup/msw.js";
 *
 * MSW 3's `msw/node` intercepts at the Node.js socket layer, which Bun's native
 * `fetch` never touches, so `setupServer()` cannot see requests under `bun test`.
 * Instead we define a custom network that patches the global `fetch` with the
 * web `FetchInterceptor`, which is the approach MSW recommends for non-Node
 * runtimes (https://mswjs.io/docs/api/experimental/define-network).
 */
import { afterAll, afterEach, beforeAll } from "bun:test";
import { FetchInterceptor } from "@mswjs/interceptors/fetch/web";
import { http, HttpResponse } from "msw";
import { defineNetwork, InterceptorSource } from "msw/experimental";

// Default handlers can be extended per-test via server.use(...)
// Error on unhandled requests to catch missing mocks
export const server = defineNetwork({
  sources: [
    new InterceptorSource({ interceptors: [new FetchInterceptor()] }),
  ],
  onUnhandledFrame: "error",
  context: { quiet: true },
});

// Start MSW network for unit tests
beforeAll(async () => {
  await server.enable();
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(async () => {
  await server.disable();
});

export { http, HttpResponse };
