# Android Debug APK and Release Signing

## Debug APK

The GitHub Actions workflow `.github/workflows/android-apk.yml` builds a debug APK when manually
run or when a `v*` tag is pushed. The workflow requires a repository Actions variable named
`VITE_API_URL` containing the public HTTPS FastAPI URL, or a workflow input with the same URL.

The artifact is named `lifesync-ai-android-debug-apk` and contains `app-debug.apk`.

## Install the debug APK

1. Download the artifact from the successful GitHub Actions run.
2. Extract `app-debug.apk`.
3. Transfer it to an Android device and allow installation from that source.
4. Install LifeSync AI and verify login, registration, navigation, and all modules.

## Release signing

Release signing is not configured in the repository. Create a keystore outside the repository,
store the keystore and passwords only in approved GitHub Actions secrets, and add a release
signing configuration only after explicit approval.

Never commit:

- `.keystore` or `.jks` files
- keystore passwords
- key passwords
- signing keys or certificates

## Google Play

Publishing to Google Play requires a Google Play Console developer account and applicable
registration fees. Fees and requirements can change; verify current requirements directly in
Google Play Console before purchase or publication.
