# Portfolio Studio glossary

One word for one thing, in screens, the manual and new features. Code names keep the data format, so they may differ from the screen words below.

| Screen word                      | Meaning                                                                                                                                                                                      | Code name                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Photography, Engineering, Design | The three site pages the sidebar lists.                                                                                                                                                      | `photography`, `engineering`, `archive` (Design is `archive` in data and code) |
| Photo                            | One entry of the Photography page.                                                                                                                                                           | `photos`                                                                       |
| Project                          | One entry of the Engineering or Design page.                                                                                                                                                 | Engineering `projects`; Design `collections`                                   |
| Media item                       | One image or video inside a project, with its own caption, credit and position. Engineering items may be videos; Design items are currently images, and may gain video later.                | `media`                                                                        |
| Library                          | The sidebar tool that lists every file the site uses and the pages it is assigned to. Its entries are files. Add from library, Replace from library and Remove from library all refer to it. | `media` section, `LibraryPicker`                                               |
| File                             | An image or video on disk in the website folder, such as one Library entry.                                                                                                                  | `src`                                                                          |
| Import files                     | Copies files from the computer into the website folder and adds them to a project.                                                                                                           | `media.import`                                                                 |
| Remove from project              | Takes a media item out of one project. The file stays in the Library and on disk.                                                                                                            |                                                                                |
| Unlisted                         | Not shown on the site, but kept. Photography has Unlist and Lock position; Engineering's Visible box is the same idea, so both lists badge it Unlisted.                                      | `visible` is false                                                             |
| Alt text                         | The description screen readers read aloud. Photography and the Library call the field Description. It is the same text for a file everywhere.                                                | `alt`                                                                          |
| Reorder                          | Drag a row, or select it and use the up and down buttons. Shared by all three page lists in `app/ItemList.tsx`.                                                                              |                                                                                |

## Rules for new screens

- Name a thing with the screen word above. If none fits, add a row here in the same change.
- "Media" means the items inside a project, and is the heading of that list on both project pages. The sidebar tool is the Library, so the two never share a name.
- Lists of reorderable rows use `ItemList` and `ReorderButtons` rather than a new drag or button implementation.
