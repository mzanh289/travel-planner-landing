# Travel Planner landing page

An independent, static product site for the Travel Planner Android app. It uses plain HTML, CSS and JavaScript, so GitHub Pages can publish the source directly with no bundler or package installation.

## Product truth and visual system

The visual identity follows the supplied `DESIGN.md` (Rausch coral, ink, neutral surfaces, and the documented Cereal/Circular-first font stack). The hero photograph is sourced from Unsplash (`photo-150053d7b586d89ba3ee`) and stored locally as `assets/images/travel-hero.jpg`; the illustration in the preview is explicitly labeled as conceptual, not a genuine app screenshot.

The mobile project and its `DESIGN.md` were inspected before implementation. The page follows its white canvas, Rausch coral (`#ff385c`) primary accent and active coral (`#e00b41`), ink (`#222222`), muted text, and soft neutral (`#f7f7f7`) surfaces. Controls use 9px and cards 18px corner radii, with a consistent 4px-based spacing scale, 104px desktop section rhythm, and 64px mobile rhythm. Airbnb Cereal/Circular font files were not supplied; Manrope and DM Sans are loaded as web-font fallbacks, followed by local platform sans-serif options.

Verified product capabilities presented here include itinerary creation and editing, day/activity planning, itinerary map views, discovery of community itineraries, saving itineraries, public profiles/following, and sharing. No unsupported budget feature or Android version requirement is claimed.

The site uses the actual app icon, travel photography, and original route artwork. The App Preview section contains clearly identified illustrative HTML/CSS app mockups, not screenshots from the mobile app. The footer credits Chau Võ Minh Danh and Nguyễn Huỳnh Tự, and links to the HCM-UTE team repository. The APK metadata shows `versionName 1.0.0`, `minSdk 24`, and `targetSdk 36`; verify compatibility on intended devices before making broader support claims.

## Repository structure

```text
travel-planner-landing/
├── assets/
│   ├── downloads/travel-planner.apk
│   ├── icons/travel-planner-app-icon.png
│   ├── images/travel-route.svg
│   ├── images/travel-hero.jpg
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

`DESIGN.md` is kept as the supplied design reference. The owner-provided APK is the single exception to the repository's APK ignore rule and is staged with the static site.

## Local preview

Open `index.html` directly, or run a simple static server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/`. The direct APK button uses the local file under `assets/downloads/`; the page does not call the GitHub Releases API to start a download.

## GitHub repository and Pages setup

1. Create/use `mzanh289/travel-planner-landing` and push this repository to its `main` branch (not performed as part of this task).
2. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
3. The included `deploy.yml` stages only `index.html`, `assets/`, `css/`, and `js/` on pushes to `main`, and supports manual runs. It uses official `configure-pages`, `upload-pages-artifact`, and `deploy-pages` actions, with the required Pages and OIDC permissions.
4. The expected public URL is `https://mzanh289.github.io/travel-planner-landing/`. All site asset references are relative, so they resolve under this project subpath.

## APK download and GitHub Releases

The navigation, hero, and download-card CTAs link directly to `assets/downloads/travel-planner.apk` and request the filename `Travel-Planner-1.0.0.apk`. The owner-provided binary is 64,692,609 bytes (61.7 MiB), SHA-256 `B00ECFA368A94A8ADC714E354F1453026B54C00737AE1C7F5484EA3B0DD1AF3B`. The Pages workflow copies the complete `assets/` directory, including `assets/downloads/`, to its deployment artifact. GitHub Releases remains available through a separate history link; the APK download does not depend on the Releases API.

### APK metadata inspected locally

The supplied APK reports package `com.example.mobile`, version name `1.0.0`, version code `1`, minimum Android SDK `24`, and target SDK `36`. The landing site does not claim broader compatibility than those inspected metadata allow. The APK was copied byte-for-byte into the download asset; no build or signing operation was performed here.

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

- **APK link or filename looks wrong:** confirm `assets/downloads/travel-planner.apk` is included in the deployed `assets/` directory and that the same-origin link retains its `download="Travel-Planner-1.0.0.apk"` attribute.
- **GitHub Releases history link:** the secondary link opens the repository's release history; it is not required for direct APK downloads.
- **Source checkout fails:** confirm that the upstream mobile source repository is accessible, set `MOBILE_SOURCE_TOKEN` to a read-only token if it is private, and confirm the selected full SHA exists in that repository.
- **Signing configuration fails:** configure all four `ANDROID_*` secrets on the `android-release` environment. The workflow intentionally does not publish an unsigned/debug-signed release.
- **Tag mismatch:** tag `v1.2.3` is expected to correspond to the mobile source's `version: 1.2.3+...` and APK `versionName` `1.2.3`.
- **Pages does not deploy:** confirm Pages source is set to GitHub Actions and inspect the `deploy.yml` run's permissions/environment.
- **No Android compatibility displayed:** it remains unverified in the supplied project; add only after verifying the release APK's min SDK and target devices.

## Already implemented vs. manual configuration

**Implemented:** responsive static page, mobile navigation, responsive 12-column layout, keyboard-operable tabbed illustrative preview, reduced-motion-aware scroll reveals, direct local APK download, Pages deployment workflow, and optional signed APK release workflow.

**Still required in GitHub:** enable Pages with GitHub Actions; create and protect the `android-release` environment; add its signing secrets (and the optional private-source token if needed); set `MOBILE_SOURCE_REF` to a reviewed commit SHA for tag-triggered releases; then run the first release. No remote push or release was performed here.
