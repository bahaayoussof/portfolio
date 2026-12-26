import type { ReactNode } from "react";
import { View } from "react-native";
/** The status bar the phone frame draws, and the gesture bar. */
const insets = { top: 34, bottom: 10, left: 0, right: 0 };
export const SafeAreaProvider = ({ children }: { children: ReactNode }) => (
  <View style={{ flex: 1 }}>{children}</View>
);
export const useSafeAreaInsets = () => insets;
export const SafeAreaView = View;
