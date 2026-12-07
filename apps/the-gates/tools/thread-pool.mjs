/** Must be imported before anything touches libuv's pool: zlib's async deflate runs there,
 * and its default of 4 threads leaves most cores idle during PNG recompression. */
import { availableParallelism } from 'node:os';
process.env.UV_THREADPOOL_SIZE ??= String(Math.max(4, Math.min(16, availableParallelism())));
