/** Build-only, dependency-free lossless encoding. Static acquisition originals stay intact. */
import './thread-pool.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { runtimeAssets } from './package-assets.mjs';
import { optimizePngAsync, samePixelPng, scanlineSha256 } from './png-encoding.mjs';
const app = fileURLToPath(new URL('../', import.meta.url));
/** Level-9 results keyed by the source PNG's hash: unchanged art is not recompressed on the
 * next build. Every cached file is re-verified against its source pixels before use. */
const cacheDir = path.join(app, 'node_modules/.cache/optimize-build-assets');
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function optimizeCached(source, sourceSha256) {
	const cached = path.join(cacheDir, `${sourceSha256}.l9.png`);
	try {
		const bytes = await readFile(cached);
		if (bytes.equals(source) || samePixelPng(source, bytes))
			return { bytes, saved: source.length - bytes.length, cached: true };
	} catch {}
	const result = await optimizePngAsync(source);
	await mkdir(cacheDir, { recursive: true });
	await writeFile(cached, result.bytes);
	return result;
}
export async function optimizeBuildAssets(build = path.join(app, 'build')) {
	const { keep } = await runtimeAssets();
	const files = [];
	let beforeBytes = 0,
		afterBytes = 0;
	const pngs = [...keep].filter((f) => f.endsWith('.png')).sort();
	let done = 0,
		fromCache = 0;
	const progress = () => {
		if (process.stderr.isTTY)
			process.stderr.write(`\roptimizing PNGs ${done}/${pngs.length} (${fromCache} cached)`);
	};
	progress();
	const results = await Promise.all(
		pngs.map(async (file) => {
			const source = await readFile(path.join(app, 'static', file));
			const built = await readFile(path.join(build, file));
			if (!source.equals(built) && !samePixelPng(source, built))
				throw Error(`Build asset differs from original pixels: ${file}`);
			const sourceSha256 = sha256(source),
				optimized = await optimizeCached(source, sourceSha256);
			if (!built.equals(optimized.bytes)) await writeFile(path.join(build, file), optimized.bytes);
			done++;
			if (optimized.cached) fromCache++;
			progress();
			return {
				path: file,
				sourceBytes: source.length,
				bytes: optimized.bytes.length,
				saved: optimized.saved,
				sourceSha256,
				sha256: sha256(optimized.bytes),
				scanlineSha256: optimized.scanlineSha256 ?? scanlineSha256(optimized.bytes),
			};
		}),
	);
	if (process.stderr.isTTY) process.stderr.write('\n');
	for (const entry of results) {
		beforeBytes += entry.sourceBytes;
		afterBytes += entry.bytes;
		files.push(entry);
	}
	const report = {
		policy:
			'Only PNG IDAT zlib recompression in build output; original scanlines and every non-IDAT chunk verified identical. Static originals untouched.',
		pngFiles: files.length,
		changedFiles: files.filter((f) => f.saved > 0).length,
		beforeBytes,
		afterBytes,
		savedBytes: beforeBytes - afterBytes,
		files,
	};
	await writeFile(path.join(build, 'asset-encoding.json'), JSON.stringify(report, null, 2) + '\n');
	return report;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const { files, ...summary } = await optimizeBuildAssets();
	console.log(JSON.stringify(summary, null, 2));
}
