import { extendTheme, type ThemeConfig } from "@chakra-ui/react";
import { Button } from "./button";

const config: ThemeConfig = {
  initialColorMode: "system",
  useSystemColorMode: false,
};

export const theme = extendTheme({
  config,
  colors: {
    brand: {
      50: "#eef2ff",
      100: "#e0e7ff",
      200: "#c7d2fe",
      300: "#a5b4fc",
      400: "#818cf8",
      500: "#6366f1",
      600: "#4f46e5",
      700: "#4338ca",
      800: "#3730a3",
      900: "#312e81",
    },
  },
  semanticTokens: {
    colors: {
      canvas: { default: "gray.50", _dark: "gray.900" },
      card: { default: "white", _dark: "gray.800" },
      subtle: { default: "gray.100", _dark: "whiteAlpha.100" },
      line: { default: "gray.200", _dark: "whiteAlpha.200" },
      muted: { default: "gray.600", _dark: "gray.400" },
      faint: { default: "gray.500", _dark: "gray.500" },
      accent: { default: "brand.600", _dark: "brand.300" },
      upvote: { default: "orange.500", _dark: "orange.300" },
      downvote: { default: "brand.600", _dark: "brand.300" },
    },
  },
  fonts: {
    heading: "'Inter Variable', system-ui, sans-serif",
    body: "'Inter Variable', system-ui, sans-serif",
  },
  radii: { card: "14px" },
  shadows: {
    card: "0 1px 2px rgba(16, 24, 40, 0.06)",
  },
  styles: {
    global: {
      body: { bg: "canvas", color: "chakra-body-text" },
    },
  },
  components: { Button },
});
