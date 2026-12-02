# [Sharable Config Presets](https://docs.renovatebot.com/config-presets/) for [Renovate] curated by [Sanity](https://www.sanity.io)

[![Test](https://github.com/sanity-io/renovate-config/actions/workflows/test.yml/badge.svg)](https://github.com/sanity-io/renovate-config/actions/workflows/test.yml)

If keeping dependencies up to date is part of your job, then you have two options:

## Option A

1. Check if any of the dependencies are outdated.
2. For each outdated dependency find out what changed, lookup its release notes, changelog, git diff.
3. Create PRs, with the context for the team to review.
4. Some PRs should be grouped together to reduce noise, so you don't have to review 100s of PRs.
5. If you have lockfiles (`yarn.lock`, `package-lock.json`, etc) you'll likely have merge conflicts for every dependency PR you created.
6. If on a monorepo dedupe lockfiles after merging all the PRs, to avoid nasty bugs as some libraries, like `react`, breaks if multiple instances of it exists within the same render.
7. Rinse and repeat.

## Option B

1. Have [Renovatebot] do all the steps in [Option A](#option-a).
2. Ship.

# Usage

1. Install the [Renovate](https://www.mend.io/renovate/), the easiest method is the [GitHub App](https://github.com/marketplace/renovate). Other alternatives are the [Docker Image](https://hub.docker.com/r/renovate/renovate) or [Self-Hosting](https://www.mend.io/free-developer-tools/renovate/on-premises/)
2. Make sure it has access to your repository, if it does you should see it open a PR with the title `Configure Renovate` on your repository.
3. Create a `renovate.json` file in your repository root, on the default branch:
   ```json
   {
     "$schema": "https://docs.renovatebot.com/renovate-schema.json",
     "extends": ["github>sanity-io/renovate-config"]
   }
   ```
4. If you see Renovatebot opening an issue on your repo titled ["Dependency Dashboard"](https://github.com/sanity-io/renovate-config/issues/3) then you're good to go. If you're using the official GitHub app it should only take a few minutes. But if it's self hosted it might take a bit longer.

The default preset, `github>sanity-io/renovate-config`, is a composition of the following presets:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": [
    "github>sanity-io/renovate-config:base",
    "github>sanity-io/renovate-config:semantic-commit-type",
    "github>sanity-io/renovate-config:security",
    "github>sanity-io/renovate-config:strategy",
    "github>sanity-io/renovate-config:labels",
    "github>sanity-io/renovate-config:lock-file-maintenance",
    "github>sanity-io/renovate-config:rebase-when-conflicted",
    "github>sanity-io/renovate-config:node-lts",
    "github>sanity-io/renovate-config:typescript",
    "github>sanity-io/renovate-config:schedule",
    "github>sanity-io/renovate-config:min-age-exceptions",
    "github>sanity-io/renovate-config:group-recommended",
    "github>sanity-io/renovate-config:group-non-major",
    "github>sanity-io/renovate-config:pr-priority",
    "github>sanity-io/renovate-config:workarounds-esm",
    "github>sanity-io/renovate-config:workarounds-babel-plugin-react-compiler",
    "github>sanity-io/renovate-config:dedupe"
  ]
}
```

If you're overall happy with the default behavior, but there's one or two presets you disagree with, you can use `ignorePresets` to disable them:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>sanity-io/renovate-config"],
  "ignorePresets": [
    "github>sanity-io/renovate-config:branding",
    "github>sanity-io/renovate-config:labels"
  ]
}
```

There's also a collection of presets you can choose to opt-in to:

```json
[
  "github>sanity-io/renovate-config:automerge",
  "github>sanity-io/renovate-config:group-sanity",
  "github>sanity-io/renovate-config:studio-v2",
  "github>sanity-io/renovate-config:studio-v3"
]
```

`automerge` should only be used if the repository is setup to require PR review approvals and passing tests before merging.

`group-sanity` groups updates to packages owned by Sanity (`sanity`, `@sanity/*`, `@portabletext/*`, `next-sanity`, `groq`, etc.) into a single PR, which is useful since they're often released together.

While `studio-v2` and `studio-v3` use presets that are handy if you're building a [Sanity Studio](https://www.sanity.io/docs/studio) in your project.

## PR priority

When Renovate hits the open PR limit (`prConcurrentLimit`, `prHourlyLimit`) it decides which PRs to open first using `prPriority`. The `pr-priority` preset, included by default, makes sure the packages that matter most get bumped first:

| `prPriority` | What                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `100`        | Packages owned by Sanity: `sanity`, `@sanity/*`, `@sanity-labs/*`, `@portabletext/*`, `sanity-plugin-*`, `next-sanity`, `groq`, `groq-js`, etc. Regardless of dependency type.        |
| `80`         | Third-party packages we bump the most often: `vite` (and plugins), `vitest`, `tsdown`, `oxlint`, `oxfmt`, `react`, `react-dom`, `next`, `styled-components`, `turbo`, `knip`, `pnpm`. |
| `60`         | Pinning updates (`pin`, `pinDigest`) outside GitHub Actions, which are one-time and make later updates deterministic.                                                                 |
| `40`         | `dependencies`, `optionalDependencies`, and `peerDependencies`.                                                                                                                       |
| `20`         | `devDependencies`.                                                                                                                                                                    |
| `10`         | Lock file maintenance.                                                                                                                                                                |
| `0`          | Anything else, such as Docker images and `packageManager`/`engines` bumps.                                                                                                            |
| `-20`        | GitHub Actions.                                                                                                                                                                       |

Vulnerability alert PRs are always sorted first by Renovate itself, and within the same priority `patch` and `minor` updates are opened before `major`. If an update is part of a group, such as `non-major`, the group gets the priority of just one of its packages, so mixed groups are not ordered reliably.

To opt out, add the preset to `ignorePresets`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>sanity-io/renovate-config"],
  "ignorePresets": ["github>sanity-io/renovate-config:pr-priority"]
}
```

To tweak it instead, add your own `packageRules` with a `prPriority`, as rules in your config are applied after the presets.

## Private Go modules

The `go-private-modules` preset sets `GOPRIVATE=github.com/sanity-io/*`. Without it, Renovate cannot update `go.sum` when a Go module in `github.com/sanity-io` is private, for example `github.com/sanity-io/go-common`. The public checksum database `sum.golang.org` returns `404 Not Found` for these modules, and Renovate reports an "Artifact update problem".

With `GOPRIVATE`, `go` does not use the public proxy or the checksum database for these modules. It fetches them with git, and Renovate gives git its GitHub token. The Renovate app must have access to the private module repository.

The preset is not part of the default preset. Not every Renovate instance allows `GOPRIVATE` in `env`, and one that does not rejects the whole config with ``Env variable name `GOPRIVATE` is not allowed by this Renovate instance's `allowedEnv` `` and stops opening PRs. Only add it to repos where the Renovate instance has `GOPRIVATE` in `allowedEnv`, as the Mend-hosted app does through `global:safeEnv`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": [
    "github>sanity-io/renovate-config",
    "github>sanity-io/renovate-config:go-private-modules"
  ]
}
```

To set a different value, add your own `env` to your `renovate.json`. Values in your config replace the values from the presets:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>sanity-io/renovate-config"],
  "env": {
    "GOPRIVATE": "github.com/sanity-io/*,github.com/my-org/*"
  }
}
```

## Scaling PR noise, gentler onboarding for large projects

Depending on the project, the default behavior might result in too much noise. Especially if it's a large monorepo, with many outdated dependencies, and many developers sending in PRs on a general basis.
For such projects it's better to tweak the preset to use a more manual and granular mode.

> **Note:** In previous versions, this preset had `dependencyDashboardApproval` enabled by default, which meant Renovate would only create PRs when a developer explicitly approved a specific dependency update in the "Dependency Dashboard" issue. This setting is now **off by default**, so Renovate will create PRs automatically. If you want to restore the previous behavior, add `"dependencyDashboardApproval": true` to your `renovate.json`:
>
> ```json
> {
>   "$schema": "https://docs.renovatebot.com/renovate-schema.json",
>   "extends": ["github>sanity-io/renovate-config"],
>   "dependencyDashboardApproval": true
> }
> ```

If you don't want any grouping but prefer each dependency to have its own PR you can add `github>sanity-io/renovate-config:group-recommended` to the `ignorePresets` array.

If you want Renovate to rebase PRs based on its default behavior instead of only when they are conflicted, add `github>sanity-io/renovate-config:rebase-when-conflicted` to the `ignorePresets` array.

## Scaling up momentum, when a project only cares about major updates

If a project have a small backlog of outdated dependencies, and have a good CI infra setup, you can reduce noise by grouping as many dependency updates in the same PR as possible:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>sanity-io/renovate-config"],
  "ignorePresets": ["github>sanity-io/renovate-config:group-recommended"],
  "packageRules": [
    {
      "automerge": true,
      "matchDepTypes": ["devDependencies"],
      "updateTypes": ["minor", "patch"]
    }
  ]
}
```

With this setup only major dependencies get their own PRs. And dev dependencies that aren't major are automerged.

[renovatebot]: https://github.com/renovatebot/renovate
[renovate]: https://www.mend.io/renovate/
