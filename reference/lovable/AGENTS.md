<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Share the transient sample learner and goal state through a root-level React provider; it is a mock profile selection, not a security boundary, and must not use browser storage or server authentication.
- Compute dashboard progress from the actual curriculum lesson arrays so next-lesson labels and completion percentages stay consistent.
- Keep sample lesson completion in the root learner provider; course player, dashboard, and certificates derive from the same enrollment state so navigation does not reset progress.
- Use bundled sample records for public certificate lookup, with transient learner completions added only for the current visit; never imply these are real credentials.

- Keep platform typography in the shared stylesheets and load font families from the root head so all public and sample learning screens render consistently.
- Sample checkout outcomes update enrollments only through the root learner provider and a pure confirmation reducer; never connect payment APIs or persist these simulated transactions.
