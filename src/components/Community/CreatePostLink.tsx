import { Flex, Icon, Input } from "@chakra-ui/react";
import Link from "next/link";
import { useRouter } from "next/router";
import React from "react";
import { BsLink45Deg } from "react-icons/bs";
import { UserGlyph } from "../Brand/glyphs";
import { IoImageOutline } from "react-icons/io5";
import useDirectory from "../../hooks/useDirectory";

type CreatePostProps = {};

const CreatePostLink: React.FC<CreatePostProps> = () => {
  const router = useRouter();
  const { toggleMenuOpen } = useDirectory();
  const onClick = () => {
  
    // user ka check krega ni hoga to ligin ka kholega
    const { community } = router.query;
    if (community) {
      router.push(`/r/${router.query.community}/submit`);
      return;
    }
    // Open directory menu to select community to post to
    toggleMenuOpen();
  };
  return (
    <Flex
      justify="space-evenly"
      align="center"
      bg="card"
      height="56px"
      borderRadius="card"
      border="1px solid"
      borderColor="line"
      p={2}
      mb={4}
    >
      <Icon as={UserGlyph} fontSize={36} color="faint" mr={4} />
      <Input
        placeholder="Create Post"
        aria-label="Create a post"
        fontSize="10pt"
        _placeholder={{ color: "muted" }}
        _hover={{
          bg: "card",
          border: "1px solid",
          borderColor: "accent",
        }}
        _focus={{
          outline: "none",
          bg: "card",
          border: "1px solid",
          borderColor: "accent",
        }}
        bg="subtle"
        borderColor="line"
        height="36px"
        borderRadius={4}
        mr={4}
        onClick={onClick}
      />
      <Icon
        as={IoImageOutline}
        fontSize={24}
        mr={4}
        color="faint"
        cursor="pointer"
      />
      <Icon as={BsLink45Deg} fontSize={24} color="faint" cursor="pointer" />
    </Flex>
  );
};
export default CreatePostLink;
