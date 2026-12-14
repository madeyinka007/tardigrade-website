# Quickstart & Validation: Simpler, Consistent Home Hero Slider

Setup as in `specs/001-corporate-website/quickstart.md`; then `pnpm content:validate`,
`pnpm content:sync --fixtures`, `pnpm build && pnpm start`.

| Story | Steps | Expected |
|---|---|---|
| US1 Short text | `pnpm content:validate`; edit a headline to 7 words and re-run | Passes; the 7-word headline fails with "headline must be at most 6 words" |
| US1 Size | Open `/` at 320, 768, 1280, 1920px | Headline ≤ 2 lines, 26/40/48px; label, headline, line and button visible without scrolling |
| US2 Consistency | Step through slides 1→3 at each width | Text block and button in the same place (≤ 4px); same scrim; one button per slide |
| US2 Motion | Watch autoplay; hover; press pause | Text eases in; active dot fills over 7 s; counter `01 / 03`…; progress freezes on hover/pause |
| US2 Reduced motion | Enable reduced motion in the OS/browser | No easing, no progress animation, no autoplay |
| US2 No JS | Disable JavaScript | All three slides' text and buttons reachable by scrolling |

Automated: `pnpm test` (schema word limits), `pnpm test:e2e` (updated `tests/e2e/home.spec.ts`),
`pnpm test:a11y`, `pnpm lhci` (home LCP/CLS unchanged).
