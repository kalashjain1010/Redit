import type { ComponentStyleConfig } from "@chakra-ui/theme";

export const Button: ComponentStyleConfig = {
  baseStyle: {
    borderRadius: "full",
    fontWeight: 600,
  },
  sizes: {
    sm: { fontSize: "sm" },
    md: { fontSize: "sm" },
  },
  variants: {
    solid: {
      color: "white",
      bg: "brand.600",
      _hover: { bg: "brand.500", _disabled: { bg: "brand.600" } },
      _active: { bg: "brand.700" },
      _dark: {
        color: "gray.900",
        bg: "brand.300",
        _hover: { bg: "brand.200", _disabled: { bg: "brand.300" } },
      },
    },
    outline: {
      color: "accent",
      border: "1px solid",
      borderColor: "accent",
      _hover: { bg: "subtle" },
    },
    oauth: {
      height: "40px",
      border: "1px solid",
      borderColor: "line",
      _hover: { bg: "subtle" },
    },
  },
};
