---
title: "Chess Room"
date: 2026-12-28T00:05:00+03:00
summary: "Chess against full-strength Stockfish 19 with no level setting, either coached or without help. Every game ends in a detailed review that explains your mistakes and what to study. The interface is in Turkish."
tags: ["Chess", "Strategy", "Game"]
category: "Game"
oyun: true
oyunLink: "/satranc/"
oyunGorsel: "/onceki/ekran/satranc.jpg"
oyunSayilar:
  - {sayi: "1,588", ad: "hard puzzles"}
  - {sayi: "73", ad: "lessons"}
  - {sayi: "19", ad: "openings"}
  - {sayi: "3,332", ad: "opening names"}
bolumler:
  - ad: "Coached game"
    link: "/satranc/#koclu"
    gorsel: "/onceki/ekran/satranc.jpg"
    metin: "The idea behind each move, the opponent's threat, three-step hints, and tabs for opening, strategy, tactics, middlegame and endgame."
  - ad: "Plain game"
    link: "/satranc/#yalin"
    gorsel: "/onceki/ekran/satranc-yalin.jpg"
    metin: "No hints, no evaluation, no takebacks. Play with a clock if you like."
  - ad: "Game review"
    link: "/satranc/#partiler"
    gorsel: "/onceki/ekran/satranc-inceleme.jpg"
    metin: "Turning points, why each mistake was one, the right line and what to study. You can also paste a game played elsewhere."
  - ad: "Hard puzzles"
    link: "/satranc/#bulmacalar"
    gorsel: "/onceki/ekran/satranc-bulmaca.jpg"
    metin: "Mates in 3, 4 and 5, combinations, only-move saves and endgames. It also explains why a wrong move fails."
  - ad: "Lessons"
    link: "/satranc/#dersler"
    gorsel: "/onceki/ekran/satranc-ders.jpg"
    metin: "Openings, strategy, tactics, the middlegame, endgames and four classic games."
  - ad: "Endgame drills"
    link: "/satranc/#ders/e-lucena"
    gorsel: "/onceki/ekran/satranc-son.jpg"
    metin: "Win the Lucena, hold the Philidor, mate with bishop and knight: read the position, then play it against the engine."
---

The opponent in this room never gets weaker. There is no strength setting; what changes is how much help you get. In coached mode you read the idea behind every move, in plain mode you are on your own. In both, the real work starts when the game ends.

<div class="app-actions">
<a class="pdf-card" href="/satranc/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8M9 21l1-9h4l1 9M8 12h8M12 3a3 3 0 0 1 2 5.5L14 12h-4l0-3.5A3 3 0 0 1 12 3Z"/></svg></span>
  <span class="pdf-text"><strong>Open the Chess Room</strong><small>Runs in the browser · Phone and computer · In Turkish</small></span>
</a>
</div>

### Where the puzzles come from

All of them were generated for this page. The mate problems come from exhaustive search: the key move is unique and there is no shorter mate. The others were picked from games in which the engine was made to err and from constructed endgames; a position was kept only if a single move wins or saves it, and was verified with Stockfish 19. Difficulty reflects how long the engine had to search and how long the solution is, not ratings from human solvers.

### Limits

The engine's full neural network downloads 79 MB on first use and is stored in your browser; a smaller network plays until it arrives. Evaluations come from the engine, while the sentences explaining "why" come from rules and can miss subtle positional reasons. Your progress stays in your own browser.

Engine: [Stockfish](https://stockfishchess.org) and [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3). Rules: [chess.js](https://github.com/jhlywa/chess.js). Opening names: [lichess chess-openings](https://github.com/lichess-org/chess-openings) (CC0). Piece drawings: Cburnett (CC BY-SA 3.0). Built with the help of AI (Claude).
