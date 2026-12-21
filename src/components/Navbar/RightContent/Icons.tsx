import React from "react";
import { AddIcon } from "@chakra-ui/icons";
import { Button, IconButton } from "@chakra-ui/react";
import useDirectory from "../../../hooks/useDirectory";

const ActionIcons: React.FC = () => {
  const { toggleMenuOpen } = useDirectory();
  return (
    <>
      <Button
        display={{ base: "none", md: "inline-flex" }}
        size="sm"
        variant="outline"
        leftIcon={<AddIcon boxSize={3} />}
        onClick={toggleMenuOpen}
      >
        Create post
      </Button>
      <IconButton
        display={{ base: "inline-flex", md: "none" }}
        aria-label="Create post"
        size="sm"
        variant="ghost"
        icon={<AddIcon />}
        onClick={toggleMenuOpen}
      />
    </>
  );
};
export default ActionIcons;
