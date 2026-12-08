# DimSum

DimSum contains a Discord bot and a separate Vite-based dashboard.

## Requirements

- Node.js 20.19+ (20.x), 22.13+ (22.x), or 24+
- npm

## Install

```bash
git clone https://github.com/vlav98/dimsum.git
cd dimsum
npm install
cp bot/.env.example bot/.env
```

Edit `bot/.env` and set your Discord bot token and guild ID. `PREFIX` is
optional and defaults to `!`. To enable the dashboard, also set the Discord
application ID, OAuth client secret, callback URL, and a long random session
secret. Keep both bot and OAuth secrets private; the `.env` file is ignored by
Git.

The bot also needs PostgreSQL. Follow **Run with Docker** to configure and
start the database, then set `DATABASE_URL` in `bot/.env` to the local database
connection before using `npm start` or `npm run dev`. The example assumes
port 5432 and the same password as `POSTGRES_PASSWORD`.

Enable the **Message Content Intent** for the bot in the Discord Developer
Portal if you want to use prefix-based message commands.

## Start the bot

From the repository root:

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

### Register commands

Starting the bot no longer changes Discord registrations. First preview the
commands in the development guild configured by `GUILD_ID`:

```bash
npm run sync-commands --workspace=bot -- --guild
```

The preview shows existing command IDs that would be updated. Check that each
belongs to DimSum, then explicitly approve each ID when applying:

```bash
npm run sync-commands --workspace=bot -- --guild --apply --allow-update=123456789012345678
```

Repeat `--allow-update=ID` for every existing command in the preview. For
global registration, use `--global` instead of `--guild` after testing in a
development guild. Existing commands not in the catalogue are not deleted.
To update just one root and its subcommands, add `--only=art` to both the
preview and apply commands. Repeat `--only=ROOT` for additional roots. Unknown
roots are rejected; only matching selected command IDs need approval.
Registration never bulk-replaces commands. After verifying an obsolete legacy
command's ID and scope in the preview, add `--delete-legacy=ID` (repeatable)
with `--apply` to remove it individually. Discord may display guild and global
commands with the same name simultaneously.

In the production Docker image, use the compiled script instead, for example
`docker compose exec dimsum node bot/prod/sync-commands.js --guild` for a
preview; append the same approval and apply flags when ready.

For example, after deploying an `/art` change, preview its global registration:

```bash
docker compose exec -T dimsum node bot/prod/sync-commands.js --global --only=art
```

Then copy the `/art` ID from that preview:

```bash
docker compose exec -T dimsum node bot/prod/sync-commands.js --global --only=art --apply --allow-update=YOUR_ART_COMMAND_ID
```

Replace `YOUR_ART_COMMAND_ID` with the numeric ID. Use the ID from the selected
scope: guild and global IDs are different. `--only` cannot be combined with
legacy deletion flags.

### Deploy and sync in one command

From a checkout with development dependencies installed (`npm ci` on first
setup), use the same scope, root names and approved IDs:

```bash
npm run deploy -- --global --only=art --allow-update=YOUR_ART_COMMAND_ID
```

This rebuilds the Docker image, starts the bot and its database dependency with
`docker compose up --build --wait dimsum`, previews selected registrations, then
applies them. Repeat `--only=ROOT` and `--allow-update=ID` for other commands.
Use `--guild` for development-guild deployment instead. For newly created
commands there is no existing ID to approve; selecting the root authorizes
creation. Existing commands still require their exact IDs.

The helper only syncs explicitly selected roots, never bulk-replaces commands,
and does not accept deletion flags. It is an explicit deployment action, not a
startup hook: ordinary restarts do not change registrations. No token is
passed on the command line; the sync runs with the container's existing
environment. Save this command in your deployment script or shell alias to
reuse your approved IDs on future deployments.

If deployment, preview or registration fails, the helper exits with an error
and stops. Registration is not transactional: a failure can leave earlier
selected roots updated. A sync failure also leaves the new bot running; fix
the reported issue and rerun registration. Registration is needed for changed
command names, descriptions, options and choices, but not just for additions
to a generator's data lists.

### Roll back the language migration

Collaborative stories add schema version 3; per-participant blind-brief secrets
add version 4; custom prompt pools add version 5. The language rollback script below only accepts schema versions
1 and 2, and safely refuses later versions. Before returning to an older
application, stop all bot instances and back up the database, then explicitly
roll back newer tables and migration entries in reverse order:
`guild_custom_prompts` and `guild_prompt_pool_settings` (version 5),
`blind_brief_constraints` (version 4), then `chain_stories` (version 3) if needed.
This removes custom pools, private assignments and managed queues, not Discord
thread messages; restore the backup to recover that state.

An older bot version does not recognize database schema version 2. To return to
that version, first stop **all** newer bot instances and back up the database.
With the same database configuration, run:

```bash
npm run rollback-language-migration --workspace=bot -- --confirm
```

This removes only the version-2 migration marker and retains server-language
data in `guild_languages`. Starting the newer version again reapplies the marker
without deleting that data. Do not run old and new bot versions concurrently.
For Docker, stop the bot service first, then run
`docker compose run --rm --no-deps dimsum node bot/prod/rollback-language-migration.js --confirm`
while PostgreSQL is running.

## Source organization

The `bot/` and `dashboard/` workspaces keep their own source and tests.
Dashboard routes live in `dashboard/src/pages/<PageName>/`; domain-specific
components and hooks live under `dashboard/src/features/<feature>/`.
Domain-neutral UI reused across features belongs in
`dashboard/src/components/common/<ComponentName>/`, with component styles and
tests beside it. The app shell lives in `dashboard/src/app/`.

The bot's slash handlers follow their root/group/subcommand hierarchy under
`bot/src/commands/slashCommands/` (for example `art/lore/faction.ts`).
Reusable generators stay under `src/generators/`, and community services under
`src/features/`.
Curated lists live in `bot/src/data/`; generator choices and static policies
live in `bot/src/config/`, separate from PostgreSQL runtime storage.
Its dashboard API and sessions live in `src/dashboard/`, persistence in
`src/storage/`, and reusable Discord message components in `src/components/common/`.
See the workspace READMEs for details.

## Writing and community commands

Use `/help` to browse the themed command catalog. Slash commands use
root commands, groups and subcommands. Legacy registrations remain available
until individually removed during the migration.

Discord applies visibility and default permissions to a root command rather
than individual subcommands. As a result, guild-only commands within `/art`,
`/community` and `/library` can appear in DM suggestions; they still reject
execution outside a server. `/admin` requires Manage Server and is restricted
to servers. Server-specific permissions configured for old command IDs must be
reviewed after migration.

Command paths, option names and choice names remain English; their descriptions
in the command catalogue, slash-command metadata and `/help` support French.
Scheduled posts and some writing responses are also localized; other generated
content and much of the dashboard remain English.

| Theme | Commands |
| --- | --- |
| antiArtBlock | `/art write idea`, `/art write oc`, `/art write tag`, `/art write twist`, `/art character name`, `/art character interview`, `/art write blindbrief`, `/art draw pose`, `/art draw palette`, `/art draw ocvibe`, `/art draw palettechallenge`, `/art character emoji`, `/art draw emojipalette`, `/art draw emojiscene` |
| Productivity and sharing | `/community write challenge`, `/community write daily`, `/community write groupprompt`, `/community write chainstory` |
| Server games | `/game oc duel` (alias `/game oc matchup`), `/game writing roulette` |
| Personal creations | `/library oc adopt`, `/library prompt saved` |
| Adult fiction (18+) | `/nsfw fic prompt` (private; age-restricted server channels only) |

Worldbuilding tools live under `/art lore`: `faction` rolls a group's purpose,
symbol and internal tension; `artifact` rolls an object's material, effect and
who wants it; `location` rolls a place type, atmosphere and notable detail.
All three support English/French and **Save prompt**.

Generators use curated local lists, with no external AI or AO3 connection.
`/art character interview` asks three or four questions to answer in character.
`/art write blindbrief` opens a shared prompt thread for texts and images.
Each participant can request a private constraint using its button.
`/community write chainstory` creates an open collaborative thread or a persistent,
button-managed turn queue. See [the command reference](bot/README.md#collaborative-stories-and-creative-activities).
`/community write daily` is shared for the UTC day. Managers can separately enable automatic
daily posts in the dashboard.
`/art draw pose` retrieves a random drawing reference from Unsplash and requires an
`UNSPLASH_ACCESS_KEY` in `bot/.env`; get one from [Unsplash](https://unsplash.com/developers).
Its strict content filter cannot guarantee non-nude or AI-free results.
`/art draw palette` generates a color-harmony palette locally; choose a `harmony` and
set `count` from 2 to 8 or leave either random. Harmonies needing three colors
expand two-color requests to three.
`/art write oc random_hex:true` generates hex codes for unspecified hair and eye colors.
`/art draw ocvibe` combines an OC concept with a palette and color-use suggestions.
`/art character emoji`, `/art draw emojipalette`, and `/art draw emojiscene` provide curated emoji-based
character, color, and composition challenges.
`/art draw palettechallenge` starts a shared timed drawing challenge in a thread;
see the [command reference](bot/README.md#drawing-challenges) for timing,
permissions, and reference-image limitations.
`/library oc adopt` creates a first-claim-wins OC offer and saves the claimed sheet in its
owner's library. `/community write groupprompt` needs a dedicated channel set by a manager
with `/admin config writingchannel channel:#writing` or **Commands → community
→ Community writing channel** in the dashboard. The bot needs View Channel, Send Messages,
and Embed Links there. See [the command reference](bot/README.md#writing-tools)
for options and examples.

`/art write oc` accepts optional name, gender, sexuality, species, hair/eye color,
hair length, life status, and heterochromia overrides. Name and life status are
hidden by default; supply a value or set `show_name:true` or
`show_life_status:true` to generate one. Explicit `false` hides even a supplied
value, and omission takes precedence. The same show options are available for
new OCs in `/art draw ocvibe` and `/library oc adopt`; saved adoption sheets
are copied unchanged. Other blank properties are randomized. Leave `style` and
`section` blank for a quick random OC, or set
either to generate a styled character sheet. Set `omit:true` to open the
private multi-select panel and choose properties to leave out before
generating. `/library oc adopt saved_oc:<your character>` lets you offer one of your saved
OCs to the server. Adoption creates a separate copy for the claimant and
leaves your saved original untouched.

## Start the live dashboard

In the Discord Developer Portal, add this redirect URL under **OAuth2 →
General → Redirects**:

```text
http://localhost:3001/api/auth/callback
```

Set `APP_ID` to your Discord application ID and `DISCORD_CLIENT_SECRET` to the
OAuth2 client secret. Generate a session secret with
`openssl rand -hex 32`, then put the result in `SESSION_SECRET`. The dashboard
uses the `identify` and `guilds` OAuth scopes; it never exposes the client
secret or bot token to the browser. OAuth credentials are separate from the
bot token.

Start the bot (which also starts the dashboard API when these OAuth settings
are present):

```bash
npm start
```

In another terminal, from the repository root, run the Vite frontend:

```bash
npm run start --workspace=dashboard
```

Open <http://localhost:5173> and choose **Continue with Discord**. The Vite
development server forwards `/api` requests to the bot API on port 3001.
`DASHBOARD_PORT` and `DASHBOARD_ORIGIN` can override those local defaults.

The dashboard's sidebar separates **Overview** (bot status and commands) from
**My servers**, which lists only servers where you have Manage Server or
Administrator permission. The entire server card opens its settings when
DimSum is present; cards without the bot are disabled. Each shared server has
separate **Bot settings**, **Commands**, **Custom prompt pools**, and
saved-prompts pages.
**Bot settings** controls the server prefix and the bot's server nickname
(requires Change Nickname permission). **Commands** has a tab per command theme.
The catalog and option descriptions come from the bot's command definitions;
restart the bot and refresh the dashboard after updating them. The catalogue
does not check whether those definitions have been registered on Discord.
Under **community**, managers can set the community writing channel
and enable a daily story prompt or writing challenge with a channel and UTC
posting time. Schedules survive restarts; if the bot returns after today's
posting time, it sends today's missed post, not a backlog of older days.
Changing the schedule does not send a second post on a day already posted.
Under **art**, managers can view drawing challenges, hide their
references, or end them early. These actions update Discord; ending a challenge
does not lock its thread.
Under **admin**, managers can create, edit, or delete
reaction-role messages. The channel selector supports search; the emoji picker
offers default and server emojis, and also accepts Unicode or `:emoji_name:`
codes. Editing a message keeps it in its original channel. The bot needs
Manage Roles, access to the selected text channel, and a role hierarchy above
the roles being offered. Editing also needs Read Message History.
The `/admin reactionroles create` slash command provides the same
message-creation feature inside Discord. The bot adds a role when a member
reacts and removes it when they remove their reaction.

Managers can use **Custom prompt pools** to add, edit, enable, disable, and
delete writing tags, plot twists, story ideas, and OC personality traits.
Choose **Built-in + custom** or **Custom only** for the server. An empty
custom pool falls back to built-ins; if a tag or trait request needs more
distinct entries than the custom pool contains, built-ins fill the remainder.
Filtered `/art write idea` requests always use built-ins because custom ideas
have no filter metadata. Unfiltered community, blind-brief, chain-story, and
scheduled story prompts also use the pool. Personality entries apply to styled
OC sheets, generated adoption offers, and OC art vibes; the basic random OC
does not have a personality field. Entries are used as written in every language
and are not translated. DMs always use built-ins.

Generated prompts include a **Save prompt** button. Users can view their own
saved prompts in the dashboard; managers can also view prompts saved from the
server they manage. **Saved in …** has **My prompts** and **Server prompts**
tabs, both with type filters and deletion controls. Managers may delete any
save originating in that server; users may delete their own saves. DM saves
remain private and are available through **My saved prompts** in the main
navigation. OC generator results can also be saved. In Discord, use
`/library prompt saved` to browse your saves, with optional `kind` and `page` filters;
the private browser shows one prompt per page, with type-filter buttons,
**Previous**/**Next** navigation, and **Delete** to remove your current save.
Deleting a save leaves the original generated message intact.
The bot privately confirms visibility when a
prompt is saved. Prefixes, reaction-role mappings, saved prompts, schedules, and
drawing challenges are stored in PostgreSQL.

Dashboard sessions persist in PostgreSQL for 30 days of inactivity. The browser
holds only a signed session ID cookie; Discord tokens remain in the database.
Protect database access and backups, and keep `SESSION_SECRET` stable across
restarts. Signing out or revoking Discord access ends a session. Run one bot
instance: the Discord schedulers are not coordinated across multiple instances.
In production, use HTTPS and set `DISCORD_REDIRECT_URI` and `DASHBOARD_ORIGIN` to
your public HTTPS URLs and build the frontend with
`npm run build --workspace=dashboard`; the bot API serves `dashboard/dist`
when `NODE_ENV=production`.

## Run with Docker

Install Docker with the Compose plugin, then configure the bot environment:

```bash
cp bot/.env.example bot/.env
cp .env.example .env
```

Set a unique, long `POSTGRES_PASSWORD` in the root `.env` (for example, generate
one with `openssl rand -hex 32`); keep it private. Set `DISCORD_TOKEN` and
`GUILD_ID` in `bot/.env`. To enable the dashboard, also set the
Discord OAuth values (`APP_ID`, `DISCORD_CLIENT_SECRET`,
`DISCORD_REDIRECT_URI`, and `SESSION_SECRET`). Register
`http://localhost:3001/api/auth/callback` in the Discord Developer Portal for
local use and set `DISCORD_REDIRECT_URI` to that value. Leave
`DASHBOARD_ORIGIN` unset (or set it to `http://localhost:3001`); the
development frontend's `http://localhost:5173` is not used by Docker. For a
public deployment, set `DISCORD_REDIRECT_URI` to your public HTTPS callback URL
and `DASHBOARD_ORIGIN` to your public HTTPS dashboard URL, and register that
callback URL in the Discord Developer Portal.

Build and start the bot and production dashboard together:

```bash
docker compose up --build -d
docker compose logs -f
```

For command definition changes, use the deploy-and-sync helper above instead
of a deployment-only restart, or run the manual registration step afterward.

For local bot development, start only the database with
`docker compose up -d postgres` and set `DATABASE_URL` in `bot/.env`.
Do not run the local and Docker bot instances simultaneously.

The dashboard is available at <http://localhost:3001> when its OAuth settings
are configured. PostgreSQL uses the `postgres-data` volume and is accessible
only on the Docker network and localhost (`POSTGRES_PORT`, default 5432).
The database starts empty: old JSON data and file sessions are not imported.
They remain untouched, including the old Docker `dimsum-data` volume, and
users must sign in again.

Stop with `docker compose down`; the database volume is preserved. Do not use
`docker compose down -v` unless you intend to delete it. Back up the database
and protect backups because they include Discord OAuth tokens:

```bash
docker compose exec -T postgres pg_dump -U dimsum -d dimsum > dimsum-backup.sql
```

Changing `POSTGRES_PASSWORD` after initial setup also requires changing the
database role's password; changing the environment file alone does not rotate it.
Keep both `.env` files private and out of the image.

### Optional: browse PostgreSQL with pgAdmin

Add `PGADMIN_DEFAULT_EMAIL` and a separate strong `PGADMIN_DEFAULT_PASSWORD`
to the root `.env`, then start the optional service:

```bash
docker compose -f compose.yaml -f compose.pgadmin.yaml up -d pgadmin
```

Open <http://localhost:5050> and sign in with those pgAdmin credentials. Select
the preconfigured **DimSum** server and enter `POSTGRES_PASSWORD` when prompted
for the database password. The browser port can be changed with `PGADMIN_PORT`.
pgAdmin is bound to localhost; do not expose it publicly. It can view and change
all data, including OAuth tokens.

pgAdmin saves its settings in the `pgadmin-data` volume. The initial login
credentials and server definition are loaded only when that volume is first
initialized; changing the `.env` values later does not change the existing
account. Stop pgAdmin without stopping the bot with:

```bash
docker compose -f compose.yaml -f compose.pgadmin.yaml stop pgadmin
```

## Other checks

```bash
npm run build
npm run type          # TypeScript checks
npm run lint          # ESLint and the dashboard TSX line limit
npm run lint:fix      # Apply safe ESLint fixes
npm run format        # Format application code, tests, and tool configs
npm run format:check  # Check the same files without changing them
```

VS Code recommends the ESLint and Prettier extensions. With both installed,
the workspace formats supported code on save and applies ESLint fixes on
explicit saves. The bot uses double quotes; dashboard code uses single quotes.

Bot integration tests require `TEST_DATABASE_URL` pointing to a **dedicated
test database**, where the test user can create and drop schemas. Run
`TEST_DATABASE_URL=... npm test`; tests do not use `DATABASE_URL` for fixtures.

To run tests with coverage:

```bash
npm run test:coverage --workspace=dashboard
TEST_DATABASE_URL=... npm run test:coverage --workspace=bot
TEST_DATABASE_URL=... npm run test:coverage  # both workspaces
```

Each command prints a coverage summary and creates an HTML report at
`dashboard/coverage/index.html` or `bot/coverage/index.html`. Coverage includes
untested source files and excludes tests and TypeScript declaration files.
The bot's report may also mark type-only `.ts` files as uncovered, even though
they contain no executable code.

GitHub Actions runs the tests with coverage, lint, formatting, and builds on
every push and pull request. Open the **Actions** tab to see results and
download the coverage reports. The bot tests use a temporary PostgreSQL service;
no production credentials are needed. Local commits do not trigger GitHub
Actions until pushed.
