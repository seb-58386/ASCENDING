ASCENDING v10 — Personal lifestyle dashboard

A mobile-first Progressive Web App built with HTML, CSS and vanilla JavaScript.

Included areas:
- Overview dashboard and daily routine/task list
- Skincare routines and product collection
- Fitness activity journal
- Goals and consistency streaks
- Achievements and XP progression
- Daily water tracker with a customisable personal target
- Personal profile with locally stored profile picture

Version 10 improvements:
- Refined visual hierarchy, typography, spacing and contrast
- Cleaner cards, buttons, forms and navigation states
- More consistent desktop and mobile layouts
- Improved small-screen dashboard layout and thumb-friendly bottom navigation
- Better keyboard accessibility for navigation and task-dialog dismissal
- Preserved the existing localStorage keys and app data structure

How to run:
1. Extract this folder.
2. Open index.html in a modern browser for local testing.
3. For installable PWA behaviour on iPhone, host the folder on an HTTPS static host (for example GitHub Pages), then open the site in Safari and use Share > Add to Home Screen.

Data and privacy:
- App data is stored locally in the browser using localStorage.
- Data is not automatically synced between devices.
- Clearing browser website data may remove locally stored app data.
- The app does not require paid services or API keys.
- Do not store passwords or highly sensitive information in the app.

Notes:
- Existing storage keys are retained so an update should continue using data already stored on the same browser/device.
- XP is awarded once per task completion record to prevent repeated toggling from farming XP.
- Water amounts are user-entered; the default goal is only a starter setting and can be changed. Hydration needs vary between people and days.
