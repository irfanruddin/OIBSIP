# My To-Do List

A responsive to-do app built with vanilla HTML, CSS, and JavaScript. Tasks are grouped into Pending and Completed lists.
Live: https://irfanruddin.github.io/OIBSIP/TodoApp/

## Features

- Add tasks and edit their text inline.
- Complete or reopen tasks with a checkbox.
- Delete tasks from either list.
- View pending and completed task counts.
- See when a task was added and completed.
- Keep tasks between visits with browser `localStorage`.
- See an illustration and helpful message when a list is empty.

## Run locally

Open `index.html` in a modern web browser. No package installation or build step is required. If your browser restricts storage for local files, serve this folder with any local static-file server.

Tasks are stored in the browser under the `oibsip-todo-tasks` key. Storage is specific to the browser profile and site origin.

## Project files

- `index.html` — app structure and empty-state messages.
- `style.css` — responsive layout and visual styles.
- `script.js` — task interactions and persistence.
- `assets/` — empty-state illustrations.

## Illustration sources

The empty-state SVGs are from unDraw:

- [To do list](https://undraw.co/illustration/to-do-list_o3jf)
- [Checklist](https://undraw.co/illustration/checklist_bwxa)

They are used under the [unDraw license](https://undraw.co/license).
