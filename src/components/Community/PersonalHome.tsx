import React, { useState } from "react";
import { Button, Flex, Stack, Text } from "@chakra-ui/react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useSetAtom } from "jotai";
import { authModalState } from "../../atoms/authModalAtom";
import { auth } from "../../firebase/clientApp";
import useDirectory from "../../hooks/useDirectory";
import CreateCommunityModal from "../Modal/CreateCommunity";
import { LogoMark } from "../Brand/Logo";

const PersonalHome: React.FC = () => {
  const [user] = useAuthState(auth);
  const setAuthModalState = useSetAtom(authModalState);
  const { toggleMenuOpen } = useDirectory();
  const [creating, setCreating] = useState(false);
  const signedIn = (action: () => void) => () =>
    user ? action() : setAuthModalState({ open: true, view: "login" });

  return (
    <>
      <CreateCommunityModal
        isOpen={creating}
        handleClose={() => setCreating(false)}
        userId={user?.uid!}
      />
      <Flex
        direction="column"
        bg="card"
        borderRadius="card"
      overflow="hidden"
        cursor="pointer"
        border="1px solid"
        borderColor="line"
        position="sticky"
      >
        <Flex
          align="flex-end"
          color="white"
          p="6px 10px"
          height="34px"
          borderRadius="card"
          borderBottomRadius={0}
          bgGradient="linear(to-r, brand.500, purple.500)"
        ></Flex>
        <Flex direction="column" p="12px">
          <Flex align="center" mb={2}>
            <LogoMark boxSize="44px" mr={3} />
            <Text fontWeight={600}>Home</Text>
          </Flex>
          <Stack spacing={3}>
            <Text fontSize="9pt">
              Your front page: the newest posts from the communities you join.
            </Text>
            <Button height="30px" onClick={signedIn(toggleMenuOpen)}>
              Create Post
            </Button>
            <Button
              variant="outline"
              height="30px"
              onClick={signedIn(() => setCreating(true))}
            >
              Create Community
            </Button>
          </Stack>
        </Flex>
      </Flex>
    </>
  );
};
export default PersonalHome;
