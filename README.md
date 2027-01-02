# Fabric Survey with sync (Netlify)

This folder is the whole site: the app (`app/`) plus a small server function
(`netlify/functions/sync.mjs`) that stores assessments and photos in Netlify Blobs.

## One-time setup
1. Put this folder in a GitHub repository and link the repository to your Netlify site
   (Netlify: Site configuration > Build & deploy > Link repository). Netlify reads `netlify.toml`.
2. In Netlify: Site configuration > Environment variables > Add `SYNC_KEY` with a long private
   password of your choice. Redeploy once after adding it.
3. In the app on each device: home screen > ⚙ (Sync settings) > enter the same sync key > Save and sync.
   Leave the address blank when you open the app from the Netlify site.

Each deploy uses 15 Netlify credits. Syncing uses web requests and bandwidth (about 20 credits per GB).

The sync key (SYNC_KEY) is read when the site is deployed, so redeploy after changing it.

## magicplan import
On a computer (not a tablet or phone), the home screen's "Import from magicplan" lists your magicplan projects and draws the chosen one as a new assessment.
In Netlify add the environment variables `MAGICPLAN_KEY` (API key) and `MAGICPLAN_CUSTOMER` (Customer ID), then redeploy.
Both come from magicplan Cloud > API & Integrations. They stay on the server, and the function only reads from magicplan.
The import uses the same sync key as Sync, so enter that on the device first.
The keys are read when the site is deployed, so redeploy after adding or changing them. A pull request's test copy uses each key's "previews" value where one is set, and that can differ from the live one.

## Provisional BER from drawings
"Provisional BER" on the Welcome screen reads house plans (PDF, JPG, PNG, DXF) with Claude and draws the house.
In Netlify add the environment variable `ANTHROPIC_API_KEY` (an API key from platform.claude.com, paid per use), then redeploy.
The key stays on the server. The pages are sent to Anthropic to be read and are deleted from Netlify as soon as the answer is ready.
It uses the same sync key as Sync. Source, patch script and tests: `provisional/`.
