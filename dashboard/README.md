# DimSum dashboard

The dashboard is a React client for the bot's Express API. Install
dependencies from the repository root with `npm install`, configure the
dashboard OAuth variables in `bot/.env` (see the root README), and start the
bot:

```bash
npm start
```

In a second terminal, start the Vite development server:

```bash
npm run start --workspace=dashboard
```

Open <http://localhost:5173> and sign in with Discord. Vite proxies `/api`
requests to the bot on port 3001. The dashboard needs OAuth `identify` and
`guilds` scopes. It does not expose OAuth secrets to the frontend.

The dark dashboard has sidebar navigation for **Overview** and **My servers**.
Overview shows bot status and commands grouped by theme. **My servers** lists only
servers where you have Administrator or Manage Server permission and indicates
whether DimSum is added. Click anywhere on an enabled server card to open its
settings; cards for servers without the bot are disabled.
Open a shared server to access its separate pages:

- **Bot settings** (Manage Server or Administrator required): change the
  prefix and the bot's server nickname.
- **Commands** (Manage Server or Administrator required): browse theme tabs
  and command options and configure their commands. The catalog is generated
  from registered slash-command definitions; restart the bot and refresh the
  dashboard after adding a command. New custom management panels still need
  to be implemented separately. Create/edit/delete reaction-role messages.
  Search for a channel,
  choose default or server emojis, or type Unicode or `:emoji_name:` codes.
  Edited messages stay in their original channels. Existing assigned roles
  are not retroactively changed, and other members' old reactions are retained.
  **Community writing channel** selects the dedicated destination for
  `/community-write-group-prompt`. Only managers can change it; select the disabled option and
  save to stop community prompt posting. The bot needs View Channel, Send
  Messages, and Embed Links in the selected channel.
  **Automatic daily posts** schedules a story prompt or writing challenge
  in a chosen channel at a UTC time.
  Under **antiArtBlock**, **Drawing challenges** lists active `/art-draw-palette-challenge` threads and lets
  managers edit deadlines, hide a reference, or end a challenge early. Completed
  challenges are recorded from this update onward. Participant counts include
  unique non-bot users with an attachment posted by the deadline; deleted
  messages are not counted. Ending announces the deadline but does not lock the
  thread; images already saved cannot be recalled.
- **Saved in …**: **My prompts** lists your own saves from that server;
  **Server prompts** lets managers view and delete any member's saves from that
  server. Both tabs support generator-type filters and deletion with confirmation.

**My saved prompts** in the sidebar's library section includes all your saves, including
private DM saves. Deletion removes the saved entry, not the original Discord
message or someone else's saved copy. Page links use URL hashes, so browser
Back/Forward and reloading work without extra server routing configuration.

The bot needs Manage Roles and the appropriate channel permissions to publish
reaction-role messages, plus Read Message History for editing. Its highest role must be above the offered roles;
administrator and moderation roles are excluded from self-assignment.
Per-server prefixes, reaction-role mappings, saved prompts, writing channels,
and exclusive OC adoption claims persist in PostgreSQL. Back up the database
as described in the root README.

Build it with `npm run build --workspace=dashboard`; with `NODE_ENV=production`,
the bot API serves the built `dashboard/dist` files. API sessions persist in
PostgreSQL for 30 days of inactivity; run only one bot process.
`npm test` runs the dashboard tests from the repository root.

## Source layout

```text
src/
  app/                          App shell, routing, and integration tests
    components/                 Header, sidebar, and route content
    hooks/                      Authentication/data loading and hash routing
    tests/                      Integration tests grouped by feature
  components/common/
    Button/, Heading/, Select/, TextInput/, TabList/
    ChannelCombobox/, ContentCard/, Feedback/, LoadState/
  features/
    bot-settings/               Setting form and settings hook
    characters/                 OC cards and personal library hook
    commands/                   Command catalog, sections, and settings
    community-writing/          Writing-channel settings
    drawing-challenges/         Active/history views, controls, and pagination
    prompt-pools/               Custom pool forms and entries
    reaction-roles/             Role mappings, emoji picker, and editor
    saved-prompts/              Saved prompt list and library hook
    schedules/                  Daily post form and settings
  lib/                          API client
  pages/
    BotSettings/
    Characters/
    Commands/
    Login/
    Overview/
    PromptPool/
    SavedPrompts/
    Servers/
      components/ServerList/
  styles/                       Global base styles
  test/                         Shared test setup and dashboard API fixtures
  types/                        Shared dashboard types
```

Keep domain-neutral components reused across features in
`components/common/<ComponentName>/`. Place command- or data-specific UI,
hooks, and types under `features/<feature>/`, even when multiple pages use
them; page-only composition stays in `pages/`. Keep component-specific styles
and unit tests alongside their components, and app-wide styles in `app/App.css`
or `styles/`. Shared UI includes feedback, loading/retry states, tabs, and the
channel combobox. Command lists, setting forms, and saved prompt lists belong
to their respective features.

Dashboard palette and semantic color tokens live in `src/styles/theme.css`.
The light theme uses peach and mint surfaces, pink and teal primary accents,
and pastel highlights with dark text. Change the tokens there rather than
adding hardcoded colors to individual component styles.

UI icons use `iconoir-react`. Import icons by name and keep decorative icons
hidden from assistive technology; icon-only buttons still need an accessible label.

Every dashboard `.tsx` file, including tests, is limited to **100 lines**.
Extract coherent subcomponents or hooks rather than compressing formatting.
`npm run lint` from the repository root runs ESLint for both workspaces and
enforces this limit; `npm run lint --workspace=dashboard` checks just the
dashboard. Use `npm run lint:fix` for ESLint fixes and `npm run format` for
Prettier formatting.
