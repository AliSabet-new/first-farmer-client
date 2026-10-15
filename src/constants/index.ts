export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL;
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

export const Z_INDEX = {
  mobileTabBar: 150,
  mobileTabBarFab: 160,
  appHeader: 200,
  overlay: 300,
  drawer: 310,
  dialog: 400,
  dialogContent: 410,
  /** Date/time picker sheet opened from inside a dialog */
  pickerOverlay: 420,
  pickerDrawer: 430,
  /** Full-screen landing story, above the header, banner, and bottom nav */
  storyViewer: 900,
  /** Offline / reconnect status strip — above all overlays */
  networkBanner: 1000,
} as const;
