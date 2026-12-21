import React from "react";
import { MoonIcon, SunIcon } from "@chakra-ui/icons";
import { IconButton, useColorMode } from "@chakra-ui/react";

const ColorModeToggle: React.FC = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const dark = colorMode === "dark";
  return (
    <IconButton
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      icon={dark ? <SunIcon /> : <MoonIcon />}
      variant="ghost"
      size="sm"
      onClick={toggleColorMode}
    />
  );
};
export default ColorModeToggle;
