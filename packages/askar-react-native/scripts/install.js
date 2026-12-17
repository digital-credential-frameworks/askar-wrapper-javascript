const { downloadBinaryIfNeeded } = require('@askar-ts/core/installBinary')
const { binary } = require('../package.json')
const path = require('path')

downloadBinaryIfNeeded({
  packageName: binary.packageName,
  host: binary.host,
  version: binary.version,
  targetDirectory: path.join(__dirname, '../native'),
})
