# Sumsy development

## Testing saves

- Run `npm run dev` to test with your saved progress. Use the same host and port to keep the same browser save.
- Run `npm run dev:reset` for a fresh onboarding run. If the dev server is already running, open `/?reset=profile` on that server. This clears the current profile, including lesson progress, XP, and crystals.
- Open `/?reset=1` to replay the introduction while keeping lesson progress and rewards.
- Bump `profileVersion` in `src/app/profile.ts` when a save format change makes existing profiles incompatible. The new version uses its own storage key and starts with a fresh profile. Regular builds keep the same save.
- Use a fresh browser context for each automated test. Seed a profile in the current format when a test needs specific progress or rewards.

## Typography

Use the bundled Nunito Variable font throughout the app.

- Use 800 for screen headings and 900 for the Sumsy wordmark.
- Use 700 for primary buttons, answer choices, and puzzle prompts. Use 600 for secondary actions and labels.
- Use 400 for body copy and 500 at 18 px (`text-lg font-medium`) for story dialogue.
- Keep dialogue, controls, puzzle numbers, and scores as live text. Reserve illustrated lettering for the wordmark or decorative title art.
