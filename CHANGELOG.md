# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).


## [0.1.0] - 2026-11-30

First release on npm.

### Added

- `DServerClient` for dserver's REST API, with a JWT token (`setToken()`):
  - Search: `searchDatasets()` with free text and filters (creators, base
    URIs, UUIDs, tags, uploaders), pagination and sorting; the
    `X-Pagination` header is parsed into `{ total, page, per_page, pages }`
    (`parsePaginationHeader()`), also in flask-smorest's format.
  - Datasets: `getManifest()`, `getReadme()`, `setReadme()`,
    `getDatasetsByUuid()`.
  - Tags and annotations: `getTags()`, `setTags()`, `addTag()`,
    `removeTag()`, `getAnnotations()`, `setAnnotations()`,
    `setAnnotation()`, `deleteAnnotation()`.
  - Users and administration: `getMe()`, `getMySummary()`,
    `getUserSummary()`, `getCurrentUser()`, `listUsers()`, `getUser()`,
    `createUser()`, `updateUser()` (e.g. the display name),
    `updateUserAdmin()`, `deleteUser()`; base URIs and search/register
    permissions (`listBaseURIs()`, `createBaseURI()`, `deleteBaseURI()`,
    `grantSearchPermission()`, `revokeSearchPermission()`,
    `grantRegisterPermission()`, `revokeRegisterPermission()`).
  - Server: `getServerVersions()`, `checkHealth()`.
  - Dependency graphs (dserver dependency graph plugin):
    `getDependencyGraph()` returns every dataset of the graph (all pages),
    each with `derived_from`, using the server's dependency keys unless
    custom keys are given.
  - Signed URLs (dserver signed URL plugin): `getDatasetSignedUrls()`,
    `getItemSignedUrl()`, downloads of items, manifest, admin metadata,
    README, overlays and annotations, and `createDataset()` to upload a
    dataset (`getUploadUrls()`, `signalUploadComplete()`), with progress
    callbacks and cancellation via `AbortController`.
- Typed errors: `DServerError`, `AuthenticationError` (401),
  `AuthorizationError` (403), `NotFoundError` (404).
- TypeScript type definitions for requests and responses, among them
  `uploaded_by`/`uploaded_at` of datasets.
- Utilities: `generateIdentifier()` (dtool item identifiers, SHA-1),
  `generateUUID()`, `encodeUri()`, expiry helpers, `formatBytes()`,
  `withRetry()`, `chunk()`, `parallelLimit()`.
- Vue 3 composables in the separate entry point `dserver-client/vue`:
  `useDServerClient()`, `useDatasetDownload()`, `useDatasetUpload()`. Vue is
  an optional peer dependency; the client itself works without it.
- ES module and CommonJS builds with type declarations, for browsers and
  Node.js 20 or later. Built with tsdown; TypeScript 7 does the type checking
  (tools that need TypeScript's JavaScript API use TypeScript 6 through
  `@typescript/typescript6`).
- Publishing to npm from GitHub releases, with provenance.
