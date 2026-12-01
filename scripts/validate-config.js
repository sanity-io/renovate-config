#!/usr/bin/env zx

import 'zx/globals'

const files = await glob(['./*.json', '.github/renovate.json'], {
  // `packages-*.json` presets only hold package matchers, and are meant to be extended inside `packageRules`
  ignore: ['package*.json', 'packages-*.json'],
})

// Presets are repo config. The validator only applies `allowedEnv` to repo config, and the
// Mend-hosted app allows `GO*` variables in `env` through its `global:safeEnv` preset.
$.env.RENOVATE_ALLOWED_ENV = '["GO*"]'
// `default.json` sets options that only global config accepts, such as `migratePresets`.
const globalConfigFiles = ['default.json']

for (const file of files) {
  await spinner(`validating ${file}...`, async () => {
    try {
      const mode = globalConfigFiles.includes(path.normalize(file)) ? [] : ['--no-global']
      const result = (await $`renovate-config-validator ${mode} ${file}`).stdout
      console.log(result)
      if (result.includes('WARN')) {
        throw new Error(`Warnings found in config: ${file}`)
      }
    } catch (p) {
      throw new Error(`Validation failed for ${file}: ${p.stderr || p.stdout || p.message}`, {
        cause: p.errors?.[0] || p,
      })
    }
  })
}
