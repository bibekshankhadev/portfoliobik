import path from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  // Other lockfiles exist higher up this drive, so pin the project root.
  turbopack: { root: path.resolve(__dirname) },
}

export default config
