# PanierClair
This is a web extension made to reveal online food drive Nutriscore and carbon impact.

## API Usage
PanierClair uses the OpenFoodFacts API for calculating the Nutriscore and carbon impact of food products. The API provides access to a large, open database of food product information that helps generate accurate nutrition and environmental data.
OpenFoodFacts

## License

Distributed under the Apache 2.0 License. See `LICENSE` file for more information.

## How to Build

Follow these steps to build PanierClair:

1. Ensure you have [Node.js](https://nodejs.org/) (version 12 or higher) installed on your system.

2. Clone the PanierClair repository:
```shell
git clone git@github.com:4ntoninFille/PanierClair.git
```
```shell
cd PanierClair
```

3. Install the project dependencies:
```shell
npm install
```

4. Build the extension:
```shell
npm run build
```

This command will create a `dist` folder containing the built extension.

5. For development with auto-rebuilding on file changes, use:
```shell
npm run watch:chrome
```
for Chrome, or:
```shell
npm run watch:firefox
```
for Firefox.

## Publish to Chrome and Firefox

Pushing a tag `v*` builds both extensions, creates a GitHub Release, then submits the packages to the Chrome Web Store and Firefox Add-ons.

```shell
git tag v0.5.4
git push origin v0.5.4
```

You can also run **Publish Extensions** from the Actions tab. Tick **dry_run** to check credentials without uploading.

Repository secrets already used by the workflow:

- `CHROME_CLIENT_ID`, `CHROME_CLIENT_SECRET`, `CHROME_REFRESH_TOKEN`, `CHROME_EXTENSION_ID`
- `FIREFOX_API_KEY`, `FIREFOX_API_SECRET`, `FIREFOX_EXTENSION_UUID`

Add one more secret once:

- `CHROME_PUBLISHER_ID` from [Chrome Web Store Developer Dashboard → Account](https://chrome.google.com/webstore/devconsole)

Chrome Web Store API v1 shut down in October 2026, so this publisher ID is required for API v2.

## Loading PanierClair in Your Browser

### Chrome

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable "Developer mode" in the top right corner.
3. Click "Load unpacked" and select the `dist` folder from the PanierClair project.

### Firefox

1. Open Firefox and navigate to `about:debugging`.
2. Click "This Firefox" in the left sidebar.
3. Click "Load Temporary Add-on" and select any file in the `dist` folder of PanierClair.

## Development

- Make changes to the TypeScript files in the `src` folder.
- The extension will automatically rebuild if you're running `npm run watch`.
- Reload the extension in your browser to see the changes.
