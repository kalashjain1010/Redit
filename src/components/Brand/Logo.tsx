import React from "react";
import { Box, Flex, Text, type BoxProps } from "@chakra-ui/react";

export const LogoMark: React.FC<BoxProps> = (props) => (
  <Box as="svg" viewBox="0 0 32 32" boxSize="32px" aria-hidden="true" {...props}>
    <defs>
      <linearGradient id="threadly-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6366f1" />
        <stop offset="1" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="9" fill="url(#threadly-g)" />
    <path d="M9 11.5h14M9 16h10M9 20.5h6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="22.5" cy="20.5" r="2.2" fill="#fff" />
  </Box>
);

const Logo: React.FC<{ showName?: object | boolean }> = ({ showName = true }) => (
  <Flex align="center" gap={2}>
    <LogoMark />
    {showName && (
      <Text
        as="span"
        display={typeof showName === "object" ? showName : undefined}
        fontWeight={750}
        fontSize="lg"
        letterSpacing="-0.02em"
      >
        Threadly
      </Text>
    )}
  </Flex>
);

export default Logo;
