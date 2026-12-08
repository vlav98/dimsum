# DimSum Discord bot

Install dependencies from the repository root with `npm install`. Copy
`bot/.env.example` to `bot/.env` and set:

- `DISCORD_TOKEN`: the bot token from the Discord Developer Portal
- `GUILD_ID`: the development server ID used for guild command registration
- `PREFIX`: optional message-command prefix; defaults to `!`
- `UNSPLASH_ACCESS_KEY`: optional Unsplash access key for `/art draw pose`
- `APP_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`, and
  `SESSION_SECRET`: required to enable the optional Discord dashboard
- `DASHBOARD_PORT` and `DASHBOARD_ORIGIN`: optional dashboard settings
- `DATABASE_URL`: PostgreSQL connection for runs outside Docker Compose

Keep the bot token private. Start the bot from the repository root with
`npm start`; use `npm run dev` for automatic restarts while developing.

When dashboard OAuth settings are present, the bot also starts an Express API.
Register the callback URL shown in the root README in the Discord Developer
Portal. Without those settings, the bot still runs and logs that the dashboard
is disabled. See the root README for dashboard startup, feature permissions,
and deployment details.

The bot stores runtime data and dashboard sessions in PostgreSQL. Database
backups contain Discord tokens and must be kept private. Existing JSON data and
file sessions are not imported. Manage Server permission is required to change
a server's dashboard settings. Keep `SESSION_SECRET` unchanged across restarts
and run only one bot instance.
The dashboard's **My servers** page lists servers where a user has Administrator
or Manage Server permission. Server-wide saved prompts and settings remain
restricted to managers. Managers may delete saves from their
own server; users may delete their own saves, including private DM saves.
Reaction-role messages can be edited in place in the dashboard. Emoji inputs
accept Unicode, custom emoji mentions, and known default/server `:name:` codes.
The bot needs Read Message History to edit existing messages.

## Source layout

- `src/app.ts`: bot entrypoint.
- `src/commands/`: message commands and themed slash-command handlers.
- `src/events/`: Discord event handlers.
- `src/features/<feature>/`: adoption, community channels and daily posts,
  reaction roles, and saved-prompt services.
- `src/generators/`: focused story, name, character, challenge, and game
  generators; `writing.ts` is their shared public export entrypoint.
- `src/data/`: curated prompt pools, character traits, names, and default emojis.
- `src/i18n/`: locale resolution, translated response templates, and command
  localization metadata.
- `src/components/common/<component>/`: reusable Discord message components.
- `src/dashboard/`: Express API server and persistent session store.
- `src/storage/`: shared file persistence and migrations.
- `src/config/`, `src/interfaces/`, `src/types/`, `src/utils/`: configuration,
  contracts, declarations, and general helpers.
- `test/`: bot tests.

Keep command-specific helpers with their command; put reusable generation and
feature logic in their corresponding folders instead of importing it from a
command's implementation.

### Editing lists and generator settings

| Location | Content |
| --- | --- |
| `src/config/generatorOptions.ts` | Universe, mood, trope, name-style, OC-section, life-status, and matchup choices |
| `src/config/characterProperties.ts` | OC property labels, omission choices, and command-option descriptions |
| `src/config/reactionRoles.ts` | Permissions excluded from self-assignable roles |
| `src/data/generators/story.ts` | Story settings and mood/trope directions |
| `src/data/generators/names.ts` | Name parts and nicknames by style |
| `src/data/generators/character.ts` | Personalities, flaws, phobias, aesthetics, roles, powers, and secrets |
| `src/data/generators/writing.ts` | Keywords, twists, and writing challenges |
| `src/data/generators/fr/` | French story settings, keywords, twists, and writing challenges |
| `src/data/generators/games.ts` | Roulette pools and OC-matchup scenarios |
| `src/data/generators/fanfic.ts` | Fanfic prompts, settings, genres, tropes, and additional tags |
| `src/data/generators/otp.ts` | Two-character prompt templates |
| `src/data/generators/dialogue.ts` | Original English dialogue prompts, themes, ratings and content warnings |
| `src/data/generators/alternateUniverses.ts` | English alternate-universe names; mature entries are flagged individually |
| `src/data/generators/apocalypse.ts` | English apocalypse causes and post-apocalyptic romance prompts |
| `src/data/generators/mermaids.ts` | English mermaid encounters, transformations and age-restricted horror prompts |
| `src/data/generators/adultFic.ts` | Manually reviewed, non-explicit adult fic prompts from the supplied collection |
| `src/data/reactionEmojis.ts` | Default reaction-role emojis |

These are typed TypeScript modules bundled with the bot, not runtime storage.
Edit lists there and rebuild/restart the bot (or use the development watcher).
Keep prompt order and intentional duplicates when preserving existing random
weighting. The daily challenge also depends on the challenge list's order and
length. Adding a name style or universe requires its matching data entries;
TypeScript checks those mappings. Persistent server data stays in PostgreSQL.

### Editing translations

Localized response templates live in `src/i18n/locales/en-US.ts` and `fr.ts`.
Add the same key and interpolation variables (for example `{date}`) in both
files, then use `translate` from `src/i18n/messages.ts`. Discord command
localizations are in `src/i18n/locales/fr-commands.ts`, with English root and
group descriptions in `en-US-commands.ts`. English subcommand and option
descriptions are still defined by their command builders. Command paths, option
names and choice names remain English; keep choice values stable when editing
translations.

French daily challenges must remain in the same order and have the same count
as the English list so both languages select the same challenge each day.
Not all bot responses, generator content, or dashboard screens are localized yet.

## Writing tools

Run `/help` for commands grouped by theme. All generators use curated local
lists, not an external AI service. Most writing generators offer a **Save prompt**
button and type filters in `/library prompt saved` and the dashboard.

| Command | Options and behavior |
| --- | --- |
| `/art write idea` | Optional `universe` (fantasy, modern, sci-fi, historical, supernatural), `mood`, and `trope`. Filters shape the scenario, rather than only adding labels. |
| `/art write oc` | Optional property overrides; blank properties are randomized except name and life status, which are hidden unless supplied or enabled with `show_name:true` or `show_life_status:true`. Explicit `false` hides supplied values; omission takes precedence. Set `random_hex:true` for hex hair and eye colors. Leave `style` and `section` blank for a quick random OC, or set either for a styled character sheet. Set `omit:true` to choose properties to leave out. |
| `/art write tag` | Optional `count` from 1–5; draws distinct evocative keywords. |
| `/art write twist` | Draws a plot twist for a work in progress. |
| `/art resources promptlists` | Privately browse links to English-language prompt lists for writing or drawing by category. The explicitly adult AU list is shown only in age-restricted server channels or their threads; other external pages may also contain mature themes. |
| `/art resources dialogue` | Rolls an original English dialogue prompt for writing or drawing, with a Save prompt button. Optional `theme`: general, comfort, fluff, angst, argument, friendship or soulmates. Optional `rating`: sfw (default) or mature. Mature results require an age-restricted server channel or its threads. |
| `/art resources au` | With no options, rolls one equally weighted English AU name. Choose `setting:apocalypse` or `setting:mermaid` for a themed English prompt. Category requires a matching setting. Adult and disturbing AU names and mermaid horror prompts are eligible only in age-restricted server channels or their threads. Includes Save prompt support. |
| `/nsfw fic prompt` | Private English prompts for consenting adult characters. Requires `adults:true` in an age-restricted server channel or its threads. Optional `theme`: romance, intimacy or fantasy; `first` and `second`: character names. No Save prompt button. |
| `/art character name` | Optional `style`, `count` from 1–5, and `nickname:true`. Returns distinct suggestions. |
| `/art character interview` | Optional OC `name` and `count` (3 or 4; otherwise random). Public rapid-fire questions to answer in character, with a Save prompt button. |
| `/art write blindbrief` | Public prompt with a submission thread for texts and images. Each participant can receive their own private constraint via a button; the command author receives theirs immediately. |
| `/art lore faction` | Rolls a group or organization with its purpose, signature symbol/motif and internal tension. |
| `/art lore artifact` | Rolls a notable object with its material, quirk/effect and who wants it. |
| `/art lore location` | Rolls a place type, atmosphere and one notable detail for backgrounds or setting notes. |
| `/community write challenge` | Draws a fresh micro-writing task. |
| `/community write daily` | Everyone gets the same challenge throughout the UTC day, changing at midnight UTC. The curated challenge list cycles; this is not an automatic posting schedule. |
| `/game oc duel` or `/game oc matchup` | Optional `first` and `second` descriptions, including autocomplete for your saved OCs; omitted characters are generated. Optional `situation`: debate, survival, or contest. Members decide the outcome; the bot never picks a winner. |
| `/library oc adopt` | Offers a full OC in a server, optionally choosing its `style` or one of your saved OCs with `saved_oc`. The first member to click **Adopt this OC** permanently claims it. |
| `/community write groupprompt` | Posts one shared scenario in the server's manager-configured writing channel. |
| `/community write chainstory` | Creates a collaborative thread here. Optional `mode`: open (default) or managed; `format`: line, paragraph (default), or sketch; `starter`: custom opening of up to 1000 characters. |
| `/game writing roulette` | Mixes a trope, location, object, and absurd constraint. |
| `/art draw pose` | Shows a random pose reference photo from Unsplash, with photographer credit. Requires `UNSPLASH_ACCESS_KEY` from [Unsplash](https://unsplash.com/developers). Uses Unsplash's strict content filter, which cannot guarantee non-nude or AI-free results. |
| `/art draw palette` | Generates a color-harmony palette with swatches and hex codes. Optional `count` from 2–8 and `harmony`; omitted values are random. Harmonies needing three colors expand a two-color request to three. No external service is needed. |
| `/art draw ocvibe` | Generates an OC concept, palette swatches, and a short color-use script. Use `show_name:true` or `show_life_status:true` to include those normally hidden fields. |
| `/art character emoji` | Rolls 3–4 character design emojis. Optionally choose `genre` (fantasy, modern, sci-fi, gothic) and `count` (3 or 4). |
| `/art draw emojipalette` | Rolls a curated two-emoji, five-color palette with a 70/30 color-use suggestion. |
| `/art draw emojiscene` | Combines a setting, time or weather, and focal object into an illustration prompt. |
| `/art draw palettechallenge` | Starts a timed thread challenge with a shared palette and Unsplash pose reference. |

Examples:

```text
/art write idea universe:fantasy mood:hopeful trope:found family
/art write oc style:modern section:personality
/art write oc omit:true
/art character name style:mysterious count:3 nickname:true
/art draw palette count:8
/art draw palette count:2 harmony:Triadic
/art write oc random_hex:true heterochromia:true
/art draw palettechallenge view_minutes:10 submit_minutes:60
/game oc duel first:Aster, a stubborn gardener second:Vale, a shy archivist situation:debate
/art character interview name:Aster count:4
/art write blindbrief
/art resources promptlists category:general
/art resources dialogue theme:comfort
/art resources dialogue theme:angst rating:mature
/art resources au
/art resources au setting:apocalypse category:romance
/art resources au setting:apocalypse category:natural
/art resources au setting:mermaid category:transformation
/art resources au setting:mermaid category:horror
/art lore faction
/art lore artifact
/art lore location
/community write chainstory mode:managed format:paragraph
```

Apocalypse categories are `natural`, `manmade`, `supernatural` and `romance`.
Mermaid categories are `general`, `transformation` and `horror` (Serenephobia).
Discord shows one static category dropdown for both settings; the bot rejects
mismatched setting/category pairs rather than returning unrelated prompts.
Omit the category to mix eligible prompts within the chosen setting. Mermaid
horror is excluded outside age-restricted server channels and their threads,
including when no category is specified.

The `/art lore` commands work for both writing and visual-art studies. They
use curated pools in `src/data/generators/worldbuilding.ts` and its `fr/`
counterpart. Titles, field labels and content follow the user's supported
Discord language; command names remain English. Use **Save prompt** to keep a
result in your library under **Other**. These commands introduce no database
migration or server-wide settings. Deploy the new bot and sync `/art` using the
preview-first registration process to make the new group visible on Discord.

Dialogue text, theme/rating labels and content warnings remain English for every
Discord locale. Prompts are original DimSum content, not copied from the linked
Tumblr lists. Mature entries cover non-explicit themes such as bereavement,
imprisonment and war aftermath; they are opt-in even in age-restricted channels.
Warnings are displayed separately from the rating, including for SFW conflict.
Some theme/rating combinations have no entries yet; the bot reports this rather
than returning a different rating. Saved copies keep their rating and warnings.
Adding author-sourced prompts later requires confirmed bot-redistribution
permission and author/source attribution. No database migration is needed;
deploy and sync `/art` using the preview-first registration process.

### Adult fiction

`/nsfw fic prompt adults:true theme:romance first:Aster second:Vale` uses a
manually reviewed subset, with non-explicit adaptations of selected ideas from
the supplied collection. The full pasted list is
not imported or executed. Age-play, age-regression, underage, coercive and
impaired-consent material is excluded; retained prompts are non-explicit.
Future additions require manual review, not just keyword filtering.

The separate `/nsfw` root is registered with Discord's `nsfw:true` and
guild-only context. Runtime checks also reject DMs, ordinary channels, threads
without a known age-restricted parent and missing/false adult confirmation.
Discord handles user age eligibility; the confirmation concerns the fictional
characters, not verification of the user's age.

All results are ephemeral and mention-safe. Saving is intentionally disabled:
the existing saved-prompt library and dashboard do not enforce age-restricted
viewing. Only command metadata appears in `/help` and the dashboard. Prompt text
stays English regardless of locale. No database migration is needed.

To deploy and register the new root for the first time:

```bash
npm run deploy -- --global --only=nsfw
```

For later updates, include the `/nsfw` ID from a registration preview using
`--allow-update=ID`. `/art` and other command roots are not made age-restricted.

### Collaborative stories and creative activities

`/community write chainstory` works in server text and announcement channels;
it does not require the configured community writing channel. Both the bot and
the invoking member need View Channel, Send Messages and Send Messages in Threads.
The bot also needs Embed Links and Create Public Threads.

Open mode posts the starter and instructions, leaving members to coordinate
their turns. Sketches can be uploaded directly to the thread.

Managed mode puts the command author first in a round-robin queue. **Join**
adds a member to the end of the queue, **Leave** removes them, and **Add beat**
opens a private form only for the current participant. A successful submission
is posted publicly with its author's mention and passes the turn to the next
member. Line contributions are a single line of up to 300 characters; paragraphs
and written sketch beats allow up to 1500 characters. Drawing attachments can
be shared separately. Ordinary chat is not deleted or counted as official turns.
Members may skip their own turn; the starter or a member with Manage Threads can
skip stalled turns or end the story. Ending stops official submissions but
leaves the thread readable. Old controls reject further actions on ended stories.

Managed queues and turn counters persist in PostgreSQL across restarts. A
version-3 migration creates `chain_stories` at bot startup; back up the database
before upgrading. Older application versions require explicitly rolling back
that table and migration entry first. Open threads do not need stored queue
state. Threads auto-archive after a day of inactivity; unarchive them to resume.

Interview questions and blind-brief constraints are curated in
`src/data/generators/creativeActivities.ts` and its `fr/` counterpart. The public
blind brief contains no secret constraint. It opens a public thread for everyone
to share text or images, with a **Get my secret constraint** button on both the
prompt and the thread instructions. Each assignment is sent ephemerally only to
that participant. The command author receives theirs immediately; the button
returns the same constraint on repeat clicks. Different participants may receive
the same constraint. Random assignments are stored privately in PostgreSQL and
survive restarts and language changes. Keep the English/French constraint lists
in matching order, and append new entries rather than reordering existing ones.

Blind briefs must start in a server text or announcement channel and require the
same bot and invoking-member permissions as chain stories. Participants need
Send Messages in Threads to contribute, plus Attach Files to upload images.
Submission threads auto-archive after a day of inactivity and can be unarchived.
Startup adds schema version 4 (`blind_brief_constraints`); back up PostgreSQL
before upgrading. Returning to a version-3 application requires explicitly rolling
back that table and its migration entry first.

All three commands use English paths and localized English/French responses.
The existing catalogue automatically includes them in `/help` and the dashboard.
After deploying the new bot, use the preview-first command-sync process in the
root README to update `/art` and `/community` on Discord.

### Community channel and adoption

A manager must run `/admin config writingchannel channel:#writing` or choose a
**Community writing channel** under **Commands → community**
in the dashboard before `/community write groupprompt` works.
Only text and announcement channels are supported. The bot needs View Channel,
Send Messages, and Embed Links, and the invoking member must be able to view
and send messages in that channel. Clear the dashboard's channel selection to
disable group prompts. Posting never pings everyone.

The server's **Bot settings** page contains the message-command prefix and
server nickname (the bot needs Change Nickname permission). The **Commands**
page groups commands into theme tabs and places configurable tools alongside
their command descriptions. **community → Automatic daily posts**
can send a story prompt or the `/community write daily` writing challenge to a chosen channel
at a UTC time. It is disabled by default, checks every minute, and persists the
last posted date. After downtime it sends today's missed post once, not older
days. Editing a schedule does not reset that date. This scheduler, like the
file-based storage, supports a single bot process.

An adoption claim and its saved OC are written atomically. Claims survive bot
restarts, and deleting the saved sheet (including manager deletion) does **not**
release the claim. Offers are exclusive, but this is a community claim record,
not an intellectual-property ownership system. Find the adopted sheet through
`/library prompt saved kind:oc` or the dashboard. An unclaimed offer has no ordinary
Save button.

Storage also includes dedicated writing channels, adoption offers, daily-post
schedules, active drawing challenges, and completed challenge history. Back up
the PostgreSQL database as described in the root README.

### Drawing challenges

Run `/art draw palettechallenge` in a server text or announcement channel. The bot
posts a palette and opens a thread with an Unsplash pose reference. Optional
`view_minutes` and `submit_minutes` are each 1–720 minutes, defaulting to 10
minutes of viewing and 60 minutes to submit after viewing ends. Post work in
the thread at any time before the deadline. The bot shows Discord timestamps,
removes the reference image when viewing ends, and announces both transitions.
The deadline is announced, not enforced; the thread remains open.

The bot needs View Channel, Send Messages, Create Public Threads, Send Messages
in Threads, Read Message History, Embed Links, and Attach Files. The command
requires `UNSPLASH_ACCESS_KEY`; Unsplash's strict filter does not guarantee
non-nude or AI-free images. Removing the image from the message cannot prevent
people from saving it or visiting the credited source. Pending deadlines
survive restarts, but actions can be delayed while the bot is offline or lacks
permissions; they resume when it can access the thread again.
Server managers can view active challenges under **Commands → art**
in the dashboard, edit deadlines, hide a reference, or end a challenge early.
Completed challenges are recorded from this update onward. Participant counts
are calculated from accessible thread messages: unique non-bot users who posted
an attachment by the deadline. Deleted messages cannot be counted.
New drawing challenges keep the command user's language for later updates;
older challenges without a stored language continue in English. Before
rolling back to a version that only recognizes English challenge labels,
finish any active French challenges: the older version cannot edit their
localized starter-message deadlines.

### Command organization

Slash-command handler paths mirror the Discord hierarchy under
`src/commands/slashCommands/<root>/<group>/<subcommand>.ts`:

| Folder | Commands |
| --- | --- |
| `art/write/` | `idea`, `tag`, `twist`, `randomprompt`, `fanficprompt`, `otpprompt`, `oc`, `blindbrief` |
| `art/draw/` | `pose`, `palette`, `ocvibe`, `palettechallenge`, `emojipalette`, `emojiscene` |
| `art/character/` | `name`, `emoji`, `interview` |
| `art/lore/` | `faction`, `artifact`, `location` |
| `art/resources/` | `promptlists`, `dialogue`, `au` |
| `community/write/` | `challenge`, `daily`, `groupprompt`, `chainstory` |
| `game/oc/`, `game/writing/` | `duel`, `matchup`; `roulette` |
| `library/oc/`, `library/prompt/` | `adopt`; `saved` |
| `admin/config/`, `admin/reactionroles/` | `writingchannel`; `create` |
| `utility/fun/` | `hello`, `react` |
| `nsfw/fic/` | `prompt` |
| `help.ts` | Standalone `/help` |

Each leaf file defines one subcommand. Root `index.ts` files only re-export
handlers; the slash-command parent `index.ts` retains `CommandGroups` and
`CommandList`, including their existing presentation labels and ordering.
Presentation groups and creative-medium labels are independent of file paths.
Command-specific helpers stay beside their handler (for example
`art/write/oc/`); aliases reuse their sibling handler's factory.
Command builders use their subcommand names; `catalogue.ts` associates them
with their root and group. The catalogue retains legacy IDs for dashboard
settings and routing older Discord registrations.
The dashboard derives names, descriptions, categories, and option metadata
from these local command definitions; restart the bot and refresh the
dashboard after adding one. Custom settings panels require separate UI work.
Moving handlers alone does not require Discord re-registration or a database
migration. Shared OC randomizers live in
`src/generators/character/`; reusable writing generation lives in
`src/generators/writing.ts`. Discord slash-command names and behavior are
unchanged.

## Random fanfic prompts

Use `/art write randomprompt` or `/art write fanficprompt`, optionally providing a ship name. Both
select a prompt, setting, genre, and trope from the bot's built-in lists, then
add three distinct AO3-inspired additional tags. Tags matching the selected
genre or trope are excluded to avoid repetition. The tags are curated locally
in `src/data/generators/fanfic.ts`; this does not
connect to or copy data live from AO3.

Use the **Save prompt** button on generated prompt replies to save them in the
dashboard. A saved prompt from a server is visible to its author and that
server's managers; a prompt saved in a DM is visible only to its author. The
OC generator has the same save button. In Discord, `/library prompt saved` privately
shows one save per page; optionally filter with `kind` (including story prompts,
tags, twists, names, challenges, group prompts, roulette, matchups, and existing
generator types) and select a `page`. Use the type buttons to switch filters and
**Previous**/**Next** to change pages without rerunning the command.
**Delete** removes only your current save, not the original generated message
or another user's saved copy. Deletions also disappear from the dashboard.
