import { cpSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const source = join(import.meta.dirname, 'src')
const output = join(import.meta.dirname, 'dist')

rmSync(output, { recursive: true, force: true })
cpSync(source, output, { recursive: true })
