// Opens the HTML file named by the last argument, so a test can use Electron as the browser.
const { app, BrowserWindow } = require("electron");

app.whenReady().then(() => {
  const window = new BrowserWindow({ width: 1440, height: 1000 });
  return window.loadFile(process.argv.at(-1));
});
