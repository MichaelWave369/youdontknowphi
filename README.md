# You Don't Know Φ

**Monday's Midnight Quiz Club** — an original local trivia game from PHI369 Labs / Parallax Game Studios, built for the Infinite Home.

Knowledge is optional. Humiliation is complimentary.

## Play

Once GitHub Pages is enabled: https://michaelwave369.github.io/youdontknowphi/

Or download `index.html` and open it in a modern browser. No build, account, server or dependencies required.

- **Mom vs. Mikey:** 12 questions, two local players, balanced classic and digital-era trivia.
- **Midnight Duel:** 12 mixed questions for two players.
- **Solo After Hours:** nine mixed questions for one player.
- 30 original questions, optional 20/35-second timers, keyboard shortcuts 1–4, optional browser voice, one double wager per player, and a double-value final turn.
- Correct: +1,000 points; wrong or timeout: −500. Wagers and the final-turn multiplier stack. Points are fictional.

The question sources and explanations are included in-game. Source links and speech synthesis may use the network; there is no account or backend. The existing source links have not been independently audited in this release.

## Integration

The standalone page exposes `window.PhiTrivia` (engine version 0.1.1): the question bank, Monday host profile, provider, engine and validator. Subscribe to `phi-trivia:state` on the same window for a snapshot of phase, index, mode, players and history. This is a prototype integration surface, not a deployed Infinite Home service.

## Verify

Run `node tests/engine.test.cjs` from the repository root (Node.js, no packages). It checks the bank, randomized sessions, score multipliers, ties, timeouts, invalid choices and repeated submissions.

## GitHub Pages

In **Settings → Pages**, set Source to **GitHub Actions**. The `Test and deploy You Don't Know Phi` workflow runs on every push to `main` or by manual dispatch from the Actions tab. It runs the engine tests before publishing only `index.html` and `.nojekyll` to GitHub Pages. A failed test prevents deployment.

See [LICENSE](LICENSE).
