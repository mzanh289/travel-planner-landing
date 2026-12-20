# Travel Planner landing page

An independent, static product site for the Travel Planner Android app. It uses plain HTML, CSS and JavaScript, so GitHub Pages can publish the source directly with no bundler or package installation.

## Product truth and visual system

The visual identity follows the supplied `DESIGN.md` (Rausch coral, ink, neutral surfaces, and the documented Cereal/Circular-first font stack). The hero photograph is sourced from Unsplash (`photo-150053d7b586d89ba3ee`) and stored locally as `assets/images/travel-hero.jpg`; the illustration in the preview is explicitly labeled as conceptual, not a genuine app screenshot.

The mobile project and its `DESIGN.md` were inspected before implementation. The page follows its white canvas, Rausch coral (`#ff385c`) primary accent and active coral (`#e00b41`), ink (`#222222`), body (`#3f3f3f`), muted text (`#6a6a6a`), hairlines (`#dddddd` / `#ebebeb`), and soft neutral (`#f7f7f7`) surfaces. Rounded controls use 8px, cards 14px, and a 4px-based spacing scale with 64px section rhythm. Airbnb Cereal/Circular font files were not supplied, so the page uses the documented Circular / platform sans-serif fallback stack. No external font download is required.

Verified product capabilities presented here include itinerary creation and editing, day/activity planning, itinerary map views, discovery of community itineraries, saving itineraries, public profiles/following, and sharing. No unsupported budget feature or Android version requirement is claimed.

The mobile project had an app icon but no usable app screenshot: the only screenshot-like file found was an empty 0-byte PNG. The site uses the actual app icon and a custom vector route illustration; the preview explicitly says it is an illustration rather than an in-app screenshot. Android compatibility metadata is not asserted.

## Repository structure

```text
travel-planner-landing/
├── assets/
│   ├── icons/travel-planner-app-icon.png
│   ├── images/travel-route.svg
│   └── screenshots/.gitkeep
├── css/style.css
├── js/main.js
├── .github/workflows/
│   ├── deploy.yml
│   └── release-apk.yml
├── index.html
├── README.md
└── .gitignore
```

`DESIGN.md` is kept as the supplied design reference. APK files are excluded by `.gitignore`.

## Local preview

Open `index.html` directly, or run a simple static server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/`. The release card calls the public GitHub Releases API; with no published release yet, it shows a clear fallback to the releases page.

## GitHub repository and Pages setup

1. Create/use `mzanh289/travel-planner-landing` and push this repository to its `main` branch (not performed as part of this task).
2. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
3. The included `deploy.yml` stages only `index.html`, `assets/`, `css/`, and `js/` on pushes to `main`, and supports manual runs. It uses official `configure-pages`, `upload-pages-artifact`, and `deploy-pages` actions, with the required Pages and OIDC permissions.
4. The expected public URL is `https://mzanh289.github.io/travel-planner-landing/`. All site asset references are relative, so they resolve under this project subpath.

## GitHub Releases and APK download

The release card requests `https://api.github.com/repos/mzanh289/travel-planner-landing/releases/latest`, selects the first `.apk` asset, and displays its release tag, publication date, and byte-derived size. The release name and selected APK filename are included in the accessible status text. Its primary button points directly to the asset's `browser_download_url`. No version, APK filename, compatibility claim, or Google Drive URL is hardcoded. If the API is unavailable, no release exists, or the release lacks an APK, the card explains the issue and links to the full releases list. The separate history links open the full releases list.

### APK inspected before implementation

The source workspace contains `Travel_Planner/frontend/mobile/build/app/outputs/apk/debug/app-debug.apk` and an equivalent `flutter-apk/app-debug.apk`; both were 91,613,674 bytes (about 87.4 MiB). The Flutter project declares version `1.0.0+1`; Android Gradle source declares application ID `com.example.mobile`. The APK binary's embedded version/package metadata could not be independently extracted because `aapt` / `apkanalyzer` was not available locally. These are debug-build artifacts and are **not copied into this repository or published**. The release workflow below builds a fresh signed release APK from the mobile source instead of using the debug binary.

### Release workflow and required setup

`release-apk.yml` runs on `vMAJOR.MINOR.PATCH` tags or manually. It checks out the mobile source repository `Nguyenhuynhtu-47/Travel-planner-community`, reads the mobile `pubspec.yaml` version, validates the tag, builds a release APK, verifies package/version metadata with `aapt`, verifies its signature and matches the signer certificate against the configured production keystore with `apksigner`/`keytool`, then publishes the APK as a GitHub Release asset. The mobile code is checked out and built in CI; it is not copied into this landing repository or changed by the workflow.

Before running it:

1. Ensure GitHub-hosted Actions can read `Nguyenhuynhtu-47/Travel-planner-community`. If it is private, create a fine-grained PAT with **read-only Contents** access to that repository and add it to the landing repository's `android-release` environment as `MOBILE_SOURCE_TOKEN`.
2. Create the **`android-release`** environment under repository **Settings → Environments**. Require a trusted reviewer before jobs can access its secrets and restrict deployments to approved release tags/branches. Add environment secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. Base64-encode the keystore locally without printing the value into logs or committing it. These are required by the app's existing Gradle signing guards; the workflow sets `TP_REQUIRE_RELEASE_SIGNING=true` so it will fail closed rather than publish a debug-signed release.
3. Make sure the tag matches the version in the selected source ref. The inspected mobile source declares `1.0.0+1`, so the matching first tag is `v1.0.0` unless the app version is deliberately changed in its own source repository.
4. Resolve the mobile source commit to a reviewed, full 40-character commit SHA. For a manual run, enter `v1.0.0` and that SHA. For a tag-triggered run, set the landing repository variable `MOBILE_SOURCE_REF` to that reviewed SHA before pushing the tag. The workflow does not fall back to a moving branch. No release was created by this task.

The workflow uses `GITHUB_TOKEN` with only `contents: write` for creating a release. The signing keystore is written only to runner temporary storage and removed even if the job fails. APK files are generated in CI and never committed to this repository.

**First release commands** (after the signing secrets and source read access are configured):

```bash
# First commit and push the landing page/workflow files to main.
git add index.html css js assets .github/workflows README.md .gitignore
git commit -m "Build Travel Planner landing and release workflows"
git push origin main

# Confirm the app source ref still declares 1.0.0+1, then tag the matching version.
git tag v1.0.0
git push origin v1.0.0
```

Or run the workflow manually with the same tag and a reviewed mobile commit SHA. A tag-push run requires the `MOBILE_SOURCE_REF` repository variable to contain a reviewed 40-character SHA. If the app source version differs, update the mobile source first and tag the exact matching `MAJOR.MINOR.PATCH` version.

## Configuration and troubleshooting

- **No latest release:** publish one with an APK asset; until then, the card points to GitHub's releases page. A public API 404 was observed before the first release was created.
- **Release has no APK:** attach/build a `.apk` asset; the dynamic page intentionally will not guess another asset.
- **Source checkout fails:** confirm that the upstream mobile source repository is accessible, set `MOBILE_SOURCE_TOKEN` to a read-only token if it is private, and confirm the selected full SHA exists in that repository.
- **Signing configuration fails:** configure all four `ANDROID_*` secrets on the `android-release` environment. The workflow intentionally does not publish an unsigned/debug-signed release.
- **Tag mismatch:** tag `v1.2.3` is expected to correspond to the mobile source's `version: 1.2.3+...` and APK `versionName` `1.2.3`.
- **Pages does not deploy:** confirm Pages source is set to GitHub Actions and inspect the `deploy.yml` run's permissions/environment.
- **API fallback appears:** check network access to `api.github.com`, repository visibility, rate limit, and whether a published release contains an APK.
- **No Android compatibility displayed:** it remains unverified in the supplied project; add only after verifying the release APK's min SDK and target devices.

## Already implemented vs. manual configuration

**Implemented:** responsive static page, mobile navigation, relative asset paths, API-driven latest-release card and graceful fallback, Pages deployment workflow, and signed APK build/release workflow.

**Still required in GitHub:** enable Pages with GitHub Actions; create and protect the `android-release` environment; add its signing secrets (and the optional private-source token if needed); set `MOBILE_SOURCE_REF` to a reviewed commit SHA for tag-triggered releases; then run the first release. No remote push or release was performed here.
