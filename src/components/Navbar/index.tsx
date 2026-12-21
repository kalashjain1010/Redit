import React from "react";
import { Box, Flex } from "@chakra-ui/react";
import { User } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { useSetAtom } from "jotai";
import {
  defaultMenuItem,
  directoryMenuState,
} from "../../atoms/directoryMenuAtom";
import { auth } from "../../firebase/clientApp";
import Directory from "./Directory";
import RightContent from "./RightContent";
import SearchInput from "./SearchInput";
import useDirectory from "../../hooks/useDirectory";
import Logo from "../Brand/Logo";

const Navbar: React.FC = () => {
  const [user] = useAuthState(auth);

  // Use <Link> for initial build; implement directory logic near end
  const { onSelectMenuItem } = useDirectory();

  return (
    <Box
      as="header"
      position="fixed"
      top={0}
      left={0}
      right={0}
      zIndex={10}
      bg="card"
      borderBottom="1px solid"
      borderColor="line"
    >
      <Flex height="56px" px={{ base: 3, md: 4 }} align="center" gap={{ base: 2, md: 3 }}>
        <Box
          as="button"
          aria-label="Threadly home"
          borderRadius="md"
          flexShrink={0}
          onClick={() => onSelectMenuItem(defaultMenuItem)}
        >
          <Logo showName={{ base: "none", md: "inline" }} />
        </Box>
        {user && <Directory />}
        <SearchInput user={user as User} />
        <RightContent user={user as User} />
      </Flex>
    </Box>
  );
};
export default Navbar;
