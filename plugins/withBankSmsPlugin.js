/**
 * withBankSmsPlugin.js — Expo Config Plugin for automatic bank SMS detection.
 *
 * What this plugin does (applied during `expo run:android` / `expo prebuild`):
 *  1. Adds RECEIVE_SMS permission to AndroidManifest.xml
 *  2. Registers SmsReceiver BroadcastReceiver in the manifest
 *     (listens for android.provider.Telephony.SMS_RECEIVED)
 *  3. Copies SmsReceiver.kt, SmsStorageModule.kt, SmsStoragePackage.kt
 *     into the android project with the correct package name
 *  4. Registers SmsStoragePackage in MainApplication so NativeModules.SmsStorageModule
 *     becomes available in JS
 *
 * After one `expo run:android`:
 *  - Every incoming bank SMS fires SmsReceiver automatically (no user interaction)
 *  - SMS is stored in SharedPreferences
 *  - JS reads pending SMS on app foreground via NativeModules.SmsStorageModule.getPendingSms()
 */

const {
  withAndroidManifest,
  withMainApplication,
  withDangerousMod,
} = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.sundar318.pfmfront';
const KOTLIN_SOURCES = ['SmsReceiver.kt', 'SmsStorageModule.kt', 'SmsStoragePackage.kt'];
const PLUGIN_DIR = path.join(__dirname, 'android');

// ── Step 1: Add BroadcastReceiver + permission to AndroidManifest.xml ────────
function withSmsManifest(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    // Ensure uses-permission for RECEIVE_SMS exists
    if (!manifest['uses-permission']) manifest['uses-permission'] = [];
    const perms = manifest['uses-permission'];
    const hasReceive = perms.some(
      (p) => p.$['android:name'] === 'android.permission.RECEIVE_SMS'
    );
    if (!hasReceive) {
      perms.push({ $: { 'android:name': 'android.permission.RECEIVE_SMS' } });
    }

    // Add receiver inside <application>
    const application = manifest.application[0];
    if (!application.receiver) application.receiver = [];

    const receiverExists = application.receiver.some(
      (r) => r.$['android:name'] && r.$['android:name'].includes('SmsReceiver')
    );

    if (!receiverExists) {
      application.receiver.push({
        $: {
          'android:name': `.SmsReceiver`,
          'android:enabled': 'true',
          'android:exported': 'true',
        },
        'intent-filter': [
          {
            $: { 'android:priority': '999' },
            action: [
              {
                $: { 'android:name': 'android.provider.Telephony.SMS_RECEIVED' },
              },
            ],
          },
        ],
      });
      console.log('[withBankSmsPlugin] Added SmsReceiver to AndroidManifest.xml');
    }

    return config;
  });
}

// ── Step 2: Copy Kotlin source files into the android project ─────────────────
function withSmsKotlinFiles(config) {
  return withDangerousMod(config, [
    'android',
    (config) => {
      const pkg = (config.android && config.android.package) || PACKAGE_NAME;
      const packagePath = pkg.replace(/\./g, '/');
      const targetDir = path.join(
        config.modRequest.platformProjectRoot,
        'app/src/main/java',
        packagePath
      );

      fs.mkdirSync(targetDir, { recursive: true });

      for (const fileName of KOTLIN_SOURCES) {
        const srcPath = path.join(PLUGIN_DIR, fileName);
        const destPath = path.join(targetDir, fileName);

        if (!fs.existsSync(srcPath)) {
          console.warn(`[withBankSmsPlugin] Source not found: ${srcPath}`);
          continue;
        }

        let content = fs.readFileSync(srcPath, 'utf8');
        content = content.replace(/PACKAGE_NAME/g, pkg);
        fs.writeFileSync(destPath, content, 'utf8');
        console.log(`[withBankSmsPlugin] Copied ${fileName} → ${destPath}`);
      }

      return config;
    },
  ]);
}

// ── Step 3: Register SmsStoragePackage in MainApplication ─────────────────────
function withSmsMainApplication(config) {
  return withMainApplication(config, (config) => {
    let contents = config.modResults.contents;

    if (contents.includes('SmsStoragePackage')) {
      // Already registered
      return config;
    }

    // Handle both Kotlin and Java MainApplication
    const isKotlin = config.modResults.path.endsWith('.kt');

    if (isKotlin) {
      if (contents.includes('PackageList(this).packages.apply {')) {
        contents = contents.replace(
          'PackageList(this).packages.apply {',
          'PackageList(this).packages.apply {\n              add(SmsStoragePackage())'
        );
      } else if (contents.includes('add(PackageList(this).packages)')) {
        contents = contents.replace(
          'add(PackageList(this).packages)',
          'add(PackageList(this).packages)\n          add(SmsStoragePackage())'
        );
      } else if (contents.includes('PackageList(this).packages')) {
        contents = contents.replace(
          'PackageList(this).packages',
          'PackageList(this).packages.apply {\n              add(SmsStoragePackage())\n            }'
        );
      } else {
        // Fallback: find "return packages" and insert before it
        contents = contents.replace(
          /return packages/,
          'packages.add(SmsStoragePackage())\n      return packages'
        );
      }
    } else {
      // Java: insert after "packages.addAll(new PackageList(this).getPackages());"
      if (contents.includes('new PackageList(this).getPackages()')) {
        contents = contents.replace(
          'packages.addAll(new PackageList(this).getPackages());',
          'packages.addAll(new PackageList(this).getPackages());\n      packages.add(new SmsStoragePackage());'
        );
      } else {
        // Fallback: insert before "return packages;"
        contents = contents.replace(
          /return packages;/,
          'packages.add(new SmsStoragePackage());\n      return packages;'
        );
      }
    }

    config.modResults.contents = contents;
    console.log('[withBankSmsPlugin] Registered SmsStoragePackage in MainApplication');
    return config;
  });
}

// ── Compose all steps ─────────────────────────────────────────────────────────
module.exports = function withBankSmsPlugin(config) {
  config = withSmsManifest(config);
  config = withSmsKotlinFiles(config);
  config = withSmsMainApplication(config);
  return config;
};
