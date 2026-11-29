# dserver-client

TypeScript/JavaScript client for [dserver](https://github.com/jic-dtool/dservercore),
the REST API for the metadata of [dtool](https://github.com/jic-dtool/dtool)
datasets. It is used by the dserver web interface,
[dserver-webapp](https://github.com/jic-dtool/dserver-webapp).

## Features

- **Search and browse datasets**: search with free text and filters,
  manifests, READMEs, server versions, user summaries
- **Edit metadata**: tags, annotations, READMEs
- **Administration**: users, base URIs, search and register permissions
- **Dependency graphs** (dserver dependency graph plugin)
- **Download and upload datasets** through signed URLs (dserver signed URL
  plugin), without credentials for the storage backend, with progress
  callbacks and cancellation via `AbortController`
- **TypeScript-first** with full type definitions; ES module and CommonJS
- **Browser and Node.js** (20 or later), uses the native `fetch`
- **Vue 3 composables** in the separate entry point `dserver-client/vue`

## Installation

```bash
npm install dserver-client
```

Vue is an optional peer dependency, needed only for `dserver-client/vue`.

## Searching and Editing Metadata

```typescript
import { DServerClient } from 'dserver-client';

const client = new DServerClient({ baseUrl: 'https://dserver.example.com', token });

const { data, pagination } = await client.searchDatasets(
  { free_text: 'topography', tags: ['raw'] },
  { page: 1, page_size: 10, sort: '-frozen_at' },
);
for (const dataset of data) console.log(dataset.uri, dataset.name);

await client.addTag(data[0].uri, 'reviewed');
await client.setAnnotation(data[0].uri, 'project', 'demo');
const graph = await client.getDependencyGraph(data[0].uuid);
```

Further methods cover READMEs and manifests (`getReadme`, `setReadme`,
`getManifest`), tags and annotations (`getTags`, `setTags`, `removeTag`,
`getAnnotations`, `setAnnotations`, `deleteAnnotation`), the current user
(`getMe`, `getMySummary`), administration (`listUsers`, `createUser`,
`updateUser`, `listBaseURIs`, `grantSearchPermission`, ...) and the server
(`getServerVersions`, `checkHealth`). See the type definitions for details.

## Quick Start

### Reading a Dataset

```typescript
import { DServerClient } from 'dserver-client';

// Initialize client with your dserver URL and JWT token
const client = new DServerClient({
  baseUrl: 'http://localhost:5000',
  token: 'your-jwt-token'
});

// Get signed URLs for a dataset
const urls = await client.getDatasetSignedUrls('s3://bucket/dataset-uuid');

// Download the manifest
const manifest = await client.downloadManifest(urls);
console.log('Items:', Object.keys(manifest.items).length);

// Download a specific item
const itemId = Object.keys(manifest.items)[0];
const content = await client.downloadItem(urls, itemId, {
  onProgress: (loaded, total) => {
    console.log(`Progress: ${Math.round(loaded/total*100)}%`);
  }
});

// Content is an ArrayBuffer - convert as needed
const text = new TextDecoder().decode(content);
```

### Uploading a Dataset

```typescript
import { DServerClient } from 'dserver-client';

const client = new DServerClient({
  baseUrl: 'http://localhost:5000',
  token: 'your-jwt-token'
});

// Prepare files to upload
const files = [
  {
    relpath: 'data/experiment1.csv',
    content: 'id,value\n1,100\n2,200',
    contentType: 'text/csv'
  },
  {
    relpath: 'data/experiment2.csv',
    content: await fetch('/local/file.csv').then(r => r.blob())
  }
];

// Create and upload the dataset
const result = await client.createDataset(
  's3://my-bucket',
  'my-experiment-data',
  files,
  {
    readme: '---\ndescription: Experiment results\nauthor: Jane Doe\n',
    onProgress: (uploaded, total, currentFile) => {
      console.log(`Uploading ${currentFile}: ${Math.round(uploaded/total*100)}%`);
    }
  }
);

console.log('Dataset created:', result.uri);
```

## API Reference

### `DServerClient`

The main client class for interacting with dserver.

#### Constructor

```typescript
const client = new DServerClient({
  baseUrl: string,      // dserver URL (e.g., "http://localhost:5000")
  token?: string,       // JWT authentication token
  fetch?: typeof fetch  // Optional custom fetch implementation
});
```

#### Methods

##### `getDatasetSignedUrls(uri: string): Promise<DatasetSignedURLsResponse>`

Get signed URLs for reading all components of a dataset.

```typescript
const urls = await client.getDatasetSignedUrls('s3://bucket/uuid');
// urls.manifest_url, urls.readme_url, urls.item_urls, etc.
```

##### `getItemSignedUrl(uri: string, identifier: string): Promise<ItemSignedURLResponse>`

Get a signed URL for a single item (more efficient for single-item access).

```typescript
const itemUrl = await client.getItemSignedUrl('s3://bucket/uuid', 'abc123...');
```

##### `downloadItem(urls, identifier, options?): Promise<ArrayBuffer>`

Download an item using the signed URLs.

```typescript
const content = await client.downloadItem(urls, identifier, {
  onProgress: (loaded, total) => console.log(`${loaded}/${total}`),
  signal: abortController.signal
});
```

##### `downloadManifest(urls): Promise<Manifest>`

Download and parse the dataset manifest.

##### `downloadAdminMetadata(urls): Promise<AdminMetadata>`

Download and parse the admin metadata.

##### `downloadReadme(urls): Promise<string>`

Download the README as a string.

##### `createDataset(baseUri, name, files, options?): Promise<UploadCompleteResponse>`

Create and upload a new dataset.

```typescript
const result = await client.createDataset(
  's3://bucket',
  'my-dataset',
  [
    { relpath: 'file.txt', content: 'Hello World' }
  ],
  {
    readme: '---\ndescription: My dataset\n',
    onProgress: (uploaded, total, file) => { ... }
  }
);
```

### Types

#### `DatasetSignedURLsResponse`

```typescript
interface DatasetSignedURLsResponse {
  uri: string;
  expiry_seconds: number;
  expiry_timestamp: string;
  admin_metadata_url: string;
  manifest_url: string;
  readme_url: string;
  item_urls: Record<string, string>;
  overlay_urls: Record<string, string>;
  annotation_urls: Record<string, string>;
  tags: string[];
}
```

#### `FileToUpload`

```typescript
interface FileToUpload {
  relpath: string;                        // Path within dataset
  content: Blob | ArrayBuffer | string;   // File content
  contentType?: string;                   // MIME type
}
```

#### `UploadOptions`

```typescript
interface UploadOptions {
  onProgress?: (loaded: number, total: number, item?: string) => void;
  signal?: AbortSignal;
  readme?: string;
  annotations?: Record<string, unknown>;
  tags?: string[];
}
```

### Utilities

The package exports several utility functions:

```typescript
import {
  generateIdentifier,  // Generate SHA-1 identifier from relpath
  generateUUID,        // Generate UUID v4
  encodeUri,           // URL-encode a URI
  isExpired,           // Check if signed URL has expired
  timeUntilExpiry,     // Seconds until expiry
  formatBytes,         // Human-readable byte size
  withRetry,           // Retry with exponential backoff
  parallelLimit        // Run promises with concurrency limit
} from 'dserver-client';
```

## Error Handling

The client throws typed errors for different failure cases:

```typescript
import {
  DServerError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError
} from 'dserver-client';

try {
  await client.getDatasetSignedUrls('s3://bucket/uuid');
} catch (error) {
  if (error instanceof AuthenticationError) {
    // Token is invalid or expired
    console.log('Please log in again');
  } else if (error instanceof AuthorizationError) {
    // User doesn't have permission
    console.log('Access denied');
  } else if (error instanceof NotFoundError) {
    // Dataset doesn't exist
    console.log('Dataset not found');
  } else if (error instanceof DServerError) {
    // Other API error
    console.log('Error:', error.message, error.status);
  }
}
```

## Cancellation

Use `AbortController` to cancel long-running operations:

```typescript
const controller = new AbortController();

// Start download
const downloadPromise = client.downloadItem(urls, identifier, {
  signal: controller.signal
});

// Cancel after 5 seconds
setTimeout(() => controller.abort(), 5000);

try {
  await downloadPromise;
} catch (error) {
  if (error.name === 'AbortError') {
    console.log('Download cancelled');
  }
}
```

## Vue.js Integration

Vue 3 composables with reactive state (loading, errors, progress):

```typescript
import { useDServerClient, useDatasetDownload, useDatasetUpload } from 'dserver-client/vue';

const { client } = useDServerClient({ baseUrl: 'https://dserver.example.com', token });
const { loadDataset, manifest, progress } = useDatasetDownload(client);
const { uploadDataset, progressPercent } = useDatasetUpload(client);
```

## Browser Support

The client uses standard Web APIs:
- `fetch` - for HTTP requests
- `crypto.subtle` - for SHA-1 identifier generation
- `TextEncoder`/`TextDecoder` - for string encoding

Supported in all modern browsers (Chrome 63+, Firefox 57+, Safari 11.1+, Edge 79+).

Node.js 20 or later.

## Releasing

1. Update the version in `package.json` and the changelog, merge to `main`.
2. Publish a GitHub release with the version as tag (e.g. `0.1.0`). The
   `publish` workflow tests the package and publishes it to npm with
   provenance, authenticated by npm trusted publishing.

## License

MIT
