import React from "react";
import { Flex } from "@chakra-ui/react";
import { User } from "firebase/auth";
import AuthModal from "../../Modal/Auth";
import AuthButtons from "./AuthButtons";
import Icons from "./Icons";
import MenuWrapper from "./ProfileMenu/MenuWrapper";
import ColorModeToggle from "../ColorModeToggle";

type RightContentProps = {
  user: User;
};

const RightContent: React.FC<RightContentProps> = ({ user }) => {
  return (
    <>
      <AuthModal />
      <Flex alignItems="center" gap={2} flexShrink={0}>
        {user ? <Icons /> : <AuthButtons />}
        <ColorModeToggle />
        <MenuWrapper />
      </Flex>
    </>
  );
};
export default RightContent;
