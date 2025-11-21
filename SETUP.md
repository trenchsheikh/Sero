# Sero App Setup Instructions

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add the logo file:**
   - Place `Sero-logo.png` in the `assets/` folder
   - The logo should be a square PNG image (recommended: 512x512px or larger)
   - If you don't have the logo yet, the app will show an error - you can temporarily comment out the Image components in `SplashScreen.tsx` and `LoginScreen.tsx`

3. **Start the app:**
   ```bash
   npx expo start
   ```

4. **Login credentials:**
   - Username: `admin`
   - Password: `pass`

## Project Structure

- `App.tsx` - Main entry point
- `src/navigation/` - Navigation setup (RootNavigator, AppTabs)
- `src/screens/` - All screen components
- `src/components/` - Reusable UI components
- `src/store/` - Zustand state management stores
- `src/theme/` - Theme colors and styling
- `src/types/` - TypeScript type definitions
- `assets/` - Images and static assets

## Features Implemented

✅ Animated splash screen with logo
✅ Login screen with local authentication
✅ Bottom tab navigation with glassmorphism
✅ Home screen with highlights and quick actions
✅ People management (list, add, detail)
✅ Moments tracking (list, add, filter by person)
✅ Profile screen with logout
✅ Cream/beige liquid-glass UI theme
✅ Smooth animations throughout
✅ Zustand state management

## Notes

- All data is stored in-memory (Zustand stores) - data will be lost on app restart
- The app uses React Navigation (not Expo Router)
- Glassmorphism effects use expo-blur
- Animations use react-native-reanimated

