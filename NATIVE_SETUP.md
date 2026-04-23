
# Native Mobile App Setup with Capacitor

This guide will help you set up and run the WorkCentral app as a native mobile application using Capacitor.

## Prerequisites

### For iOS Development:
- macOS with Xcode 12 or later
- Xcode Command Line Tools
- iOS Simulator or physical iOS device
- Apple Developer Account (for App Store submission)

### For Android Development:
- Android Studio 4.1 or later
- Android SDK
- Android device or emulator
- Google Play Console Account (for Play Store submission)

## Setup Instructions

### 1. Export and Clone Project

1. Export your project to GitHub using the "Export to GitHub" button in Lovable
2. Clone the project to your local machine:
   ```bash
   git clone <your-repo-url>
   cd workcentral
   ```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build the Web App

```bash
npm run build
```

### 4. Add Native Platforms

For iOS:
```bash
npx cap add ios
```

For Android:
```bash
npx cap add android
```

### 5. Sync Capacitor

```bash
npx cap sync
```

### 6. Run on Device/Simulator

For iOS:
```bash
npx cap run ios
```

For Android:
```bash
npx cap run android
```

## Development Workflow

1. Make changes to your React code in Lovable
2. Export/pull the latest changes: `git pull`
3. Build the project: `npm run build`
4. Sync changes: `npx cap sync`
5. The app will hot-reload if you have the development server running

## Native Features Available

- **Camera**: Document uploads using device camera
- **Geolocation**: Location-based services
- **Push Notifications**: Booking confirmations and updates
- **Haptic Feedback**: Touch interactions feel native
- **Status Bar**: Customizable status bar styling
- **Local Storage**: Offline data persistence

## Required Capacitor Plugins

The following plugins are included and configured:
- `@capacitor/core` - Core Capacitor functionality
- `@capacitor/camera` - Camera access
- `@capacitor/geolocation` - Location services
- `@capacitor/push-notifications` - Push notifications
- `@capacitor/status-bar` - Status bar customization
- `@capacitor/haptics` - Haptic feedback
- `@capacitor/preferences` - Local data storage

## Configuration

The app is configured in `capacitor.config.ts` with:
- App ID: `app.lovable.e2d93e7a10bb481b867f5a2583c80f79`
- App Name: `WorkCentral`
- Hot-reload support during development

## App Store Preparation

### Before App Store Submission:

1. **Update Production Configuration**
   - Comment out the `server` block in `capacitor.config.ts` for production builds
   - Set `webContentsDebuggingEnabled: false` for Android
   - Ensure all URLs point to production endpoints

2. **Create App Store Assets**
   - App icons (1024x1024 for iOS, various sizes for Android)
   - Splash screens for different device sizes
   - Screenshots for app store listings
   - App store descriptions and metadata

3. **Configure App Store Information**
   - Update `src/config/app-store.ts` with your app store URLs
   - Verify privacy policy and terms of service URLs
   - Set up proper app versioning

4. **Test on Physical Devices**
   - Test across different device sizes and OS versions
   - Verify all native features work correctly
   - Test offline functionality

### iOS App Store Submission:

1. **Xcode Configuration**
   ```bash
   npx cap open ios
   ```
   - Configure signing certificates and provisioning profiles
   - Set deployment target to iOS 13.0 or later
   - Update app version and build number

2. **App Store Connect**
   - Create app listing in App Store Connect
   - Upload app binary using Xcode Organizer
   - Fill out metadata, screenshots, and app information
   - Submit for review

### Google Play Store Submission:

1. **Android Studio Configuration**
   ```bash
   npx cap open android
   ```
   - Generate signed APK or AAB
   - Configure app signing key
   - Update version code and version name

2. **Google Play Console**
   - Create app listing in Google Play Console
   - Upload APK/AAB file
   - Complete store listing with metadata and screenshots
   - Submit for review

## Troubleshooting

### Common Issues:

#### Missing Dependencies
If you see TypeScript errors about missing modules:
1. Ensure all dependencies are installed: `npm install`
2. Check that required Capacitor plugins are listed in package.json
3. Run `npx cap sync` after installing new plugins

#### iOS Issues:
- Ensure Xcode is up to date
- Check iOS deployment target in Xcode project settings
- Verify signing certificates are properly configured
- Clear derived data if builds fail

#### Android Issues:
- Ensure Android Studio and SDK are properly installed
- Check Android API level compatibility
- Verify USB debugging is enabled for physical devices
- Clean and rebuild if gradle sync fails

### Build Errors:
- Clean and rebuild: `npm run build && npx cap sync`
- Check console logs for specific error messages
- Verify all imports are correct in TypeScript files
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### App Store Rejection Common Issues:
- Missing privacy policy or terms of service
- Incorrect age rating or content warnings
- Missing permission usage descriptions
- App crashes or poor performance
- Incomplete app metadata or screenshots

## Updates

When you make changes in Lovable and want to update the native app:

1. Export/sync your latest code from Lovable
2. Pull the latest changes: `git pull`
3. Install any new dependencies: `npm install`
4. Build the project: `npm run build`
5. Sync with Capacitor: `npx cap sync`

The native app will automatically include all your latest web app changes!

## Production Checklist

Before submitting to app stores:

- [ ] Remove development server URL from capacitor.config.ts
- [ ] Update app version and build numbers
- [ ] Test on physical devices (iOS and Android)
- [ ] Verify all permissions are properly described
- [ ] Confirm privacy policy and terms of service are accessible
- [ ] Test offline functionality
- [ ] Verify app icons and splash screens display correctly
- [ ] Complete app store metadata and descriptions
- [ ] Generate production builds (signed for Android)
- [ ] Test app store submission builds thoroughly

## Support

For issues specific to app store submission:
- iOS: Check Apple Developer Documentation
- Android: Check Google Play Console Help
- General Capacitor issues: Check Capacitor Documentation

For WorkCentral app support: support@workcentral.ng
