# Umbral ANVIL Test

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML) [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript) [![OpenSpec](https://img.shields.io/badge/OpenSpec-specs-5C6BC0)](https://github.com/arananet/openspec-template) [![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

> "One brief, three production routes: a direct model pass, a hand built proof, and the full ANVIL line on the same model, compared side by side."

## About

A disposable ANVIL consumer repository for a single controlled comparison. The spec at `.openspec/specs/umbral/spec.md` carries one brief at brief level: a browser game that looks like its reference painting. The ANVIL line implements it with GPT-6.3 Astra at every station (this repo's decision 0001), under the factory's full ceremony: filed spec, work order, checks gate, reviewer panel, human gate. The owner compares the result against the same brief produced by a direct single model pass and by a hand built proof.

## The experiment

- Canonical spec: `.openspec/specs/umbral/spec.md`
- Work order: `work-orders/issue-1.json` (wo-gh-1)
- Checks gate: C1 to C6 plus S6, in `tools/checks/umbral_check.mjs`, wired in `anvil.json`
- The run stops at the human gate on its branch. Nothing merges and nothing publishes from this repo.
- The final verdict is the owner playing the page.

## Contributing

This project follows OpenSpec. Specs live under `.openspec/specs/` and are written before implementation changes. See the factory at [arananet/anvil-factory](https://github.com/arananet/anvil-factory).

## Documentation

- Project brain: `brain/project.md`
- Routing exception for this repo only: `brain/decisions/0001-astra-exception.md`

## License

Apache 2.0. See [LICENSE](LICENSE). Copyright Eduardo Arana.

## Developer

Eduardo Arana

Made with ANVIL, an open source software factory: https://anvil.arananet.net

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/H2H51MPWG)
