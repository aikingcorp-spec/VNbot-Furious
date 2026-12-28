import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const bytes = readFileSync('build/vnbot-furious.wasm')
const module = new WebAssembly.Module(bytes)
assert.deepEqual(WebAssembly.Module.imports(module), [])
const { exports } = new WebAssembly.Instance(module, {})
assert.equal(exports.main(), 0)
console.log('VNBot Furious', bytes.length, 'bytes, gzip', gzipSync(bytes).length, 'bytes')
