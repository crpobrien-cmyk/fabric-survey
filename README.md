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
