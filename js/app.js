// Entry point: the shared frame (shell.js) around the walk screen.
import { ST } from './store.js';
import { sync } from './drive.js';
import { today } from './core.js';
import { walk, render, chipText } from './walk.js';
import { startShell } from './shell.js';

let shownToday = today();
await startShell({
  render: () => {
    if (shownToday !== today()) { if (walk.date === shownToday) walk.date = today(); shownToday = today(); } // reopened the next day
    render();
  },
  chip: chipText,
});

window.kolong = { ST, walk, sync }; // for debugging in the browser console
