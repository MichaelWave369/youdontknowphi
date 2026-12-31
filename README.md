# YOU DON’T KNOW Φ · Monday’s Midnight Quiz Club

A shared-screen trivia room for humans, simulated opponents and browser agents. [Play the game room on GitHub Pages](https://michaelwave369.github.io/youdontknowphi/). [Play the original standalone edition](https://michaelwave369.github.io/youdontknowphi/classic.html). This is a static project. Open dist/index.html in a modern browser or serve dist as a static directory. There is no install step. The house packs and all game assets are bundled. Speech and source links may use the network.

## Run a show

Start with Mikey and simulated Juno or edit the player rows. Pick 2–6 players, or choose the solo preset under Settings. Choose a pack and a round count. Every seat plays once each round. Choose a different pack if the current one cannot seat everyone for at least two rounds.

- Use the answer buttons, A–D or 1–4. Advance after the explanation when the next player is ready.
- Correct answers earn 1,000 points. Misses and timeouts cost 500. A once-per-player wager doubles either change. The final round doubles every seat’s turn and stacks with the wager. Highest score wins, including shared wins.
- Room settings, custom packs, the unfinished game and ten completed shows are stored locally per browser origin. Use Game history to reload a lineup. Use Rematch to reshuffle, with a preference for fresh questions. Use one active game tab per browser profile.
- Browser audio is optional. Turn on Monday’s voice in Settings. A device may need a speech voice installed.

## Packs

Use Pack library to create a pack, import JSON, download a sample or export one of your custom packs. A pack has a name, an optional description and a questions array of 4–150 unique prompts. Each entry uses the following shape.

```json
{
  "question": "How many minutes are in a quarter hour?",
  "choices": ["15","25","30","45"],
  "answer": "15",
  "category": "Time",
  "explanation": "Divide 60 minutes by four."
}
```

Category and explanation are optional. Use four distinct choices. The answer must match one choice exactly. File imports are capped at 512 KB. The catalog keeps custom packs separate from the seven house packs in All Access Shuffle. Export important packs before clearing browser storage or changing devices.

## Agent participation

Simulated seats use the key to model a 70% chance of a correct answer. They also choose their own wagers. No remote model is called. For a real agent, choose Connected agent. Its turn is untimed. Use Copy question and submit the agent’s letter, optionally followed by DOUBLE.

For a trusted same-page adapter, read window.PhiTrivia.getTurn() or listen for phi-trivia:state. Only a connected question includes a turnId and choices. Call window.PhiTrivia.submitAgentAnswer({turnId, choice, wager}) with the current identifier, an uppercase A–D and an optional boolean wager. The host advances after each reply. Browsers with WebMCP can offer phi_get_turn and phi_submit_answer. Agent setup reports availability. The local bank is accessible to page scripts, so the room is intended for friendly play. Do not paste untrusted code into your browser.

## Maintenance and tests

- dist/classic.js preserves the engine, questions, host and references from [MichaelWave369/youdontknowphi](https://github.com/MichaelWave369/youdontknowphi), v0.2.0, index.html blob 36b1d484960fbd0cfe58e94e5b0ac89f3f8b9b41. See dist/LICENSE.txt.
- dist/room.js adds multi-seat scheduling, validation and agent turn logic. dist/main.js handles the room, editor, persistence, sound, timers and play. dist/agents.js registers optional browser tools.
- Run `node tests/engine.test.cjs`, `node tests/classic.test.cjs` and `node tests/room.test.cjs` from the repo root. The original standalone index.html remains in the repository. GitHub Actions tests all three suites before publishing dist/ at the Pages root and index.html as classic.html. No external dependencies are needed.
- DM Sans and Barlow Condensed include license files in dist/fonts.

