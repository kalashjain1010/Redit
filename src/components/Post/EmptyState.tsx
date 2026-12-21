import { Flex, Icon, Text } from "@chakra-ui/react";
import React from "react";
import { BsChatSquareText } from "react-icons/bs";

const EmptyState: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <Flex
    direction="column"
    align="center"
    textAlign="center"
    gap={2}
    py={12}
    px={6}
    bg="card"
    border="1px dashed"
    borderColor="line"
    borderRadius="card"
  >
    <Icon as={BsChatSquareText} fontSize={32} color="accent" />
    <Text fontWeight={600}>{title}</Text>
    <Text fontSize="sm" color="muted" maxW="320px">
      {hint}
    </Text>
  </Flex>
);
export default EmptyState;
