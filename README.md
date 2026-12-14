# A Third Was To Do

A tiny Mac menu bar calendar and to-do list.

- **Calendar:** your calendars for the last hour and next five hours, with a red line for right now. Each calendar gets its own color.
- **To-do:** a numbered list. Drag to reorder, click the box to cross off, double-click to edit.

Open or hide the panel with **Cmd + Shift + E**, or click the icon in the menu bar or Dock.

## Run it (no admin needed)

Open Terminal and paste these one block at a time. Use `x64` instead of `arm64` if `uname -m` prints `x86_64`.

```bash
cd ~
curl -O https://nodejs.org/dist/v22.12.0/node-v22.12.0-darwin-arm64.tar.gz
tar xzf node-v22.12.0-darwin-arm64.tar.gz
curl -L -o todo.zip https://github.com/atharvaagaskar/a-third-was-to-do/archive/refs/tags/v1.1.0.zip
unzip -q todo.zip
```

```bash
export PATH="$HOME/node-v22.12.0-darwin-arm64/bin:$PATH"
cd ~/a-third-was-to-do-1.1.0
npm install
npm start
```

Next time, just run:

```bash
export PATH="$HOME/node-v22.12.0-darwin-arm64/bin:$PATH" && cd ~/a-third-was-to-do-1.1.0 && npm start
```

## Connect your calendars

In Google Calendar, open Settings, pick a calendar, and copy **Secret address in iCal format**. Click **Link** in the app and paste one link per line. Other calendars with an iCal link (Canvas, school apps) work too.

Keep those links private, since anyone with one can see that calendar.

## Your data

To-dos are saved to `~/a-third-was-to-do-todos.json`. Calendar links are saved in the app's settings folder.

## Release

The latest version is on the Releases page. Replace the version number in the download line and folder name if there is a newer one.

## Build a Mac app

Run the **Build Mac app** action on GitHub, or `npm run dist` on a Mac.
