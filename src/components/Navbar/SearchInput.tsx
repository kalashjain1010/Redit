import React, { useEffect, useState } from "react";
import {
  Box,
  Flex,
  Input,
  InputGroup,
  InputLeftElement,
  List,
  ListItem,
  Text,
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import { User } from "firebase/auth";
import {
  collection,
  documentId,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/router";
import { firestore } from "../../firebase/clientApp";

type SearchInputProps = {
  user: User;
};

// Community ids are case-sensitive, so this is a prefix match on the exact text typed.
const findCommunities = async (prefix: string) => {
  const snap = await getDocs(
    query(
      collection(firestore, "communities"),
      where(documentId(), ">=", prefix),
      where(documentId(), "<", prefix + "\uf8ff"),
      limit(6)
    )
  );
  return snap.docs.map((d) => d.id);
};

const SearchInput: React.FC<SearchInputProps> = ({ user }) => {
  const router = useRouter();
  const [text, setText] = useState("");
  const [results, setResults] = useState<{ q: string; ids: string[] }>({ q: "", ids: [] });
  const q = text.trim();
  const ids = results.q === q ? results.ids : [];

  useEffect(() => {
    if (!q) return;
    const timer = setTimeout(() => {
      findCommunities(q)
        .then((found) => setResults({ q, ids: found }))
        .catch((error) => console.error("search error", error));
    }, 200);
    return () => clearTimeout(timer);
  }, [q]);

  const go = (id: string) => {
    setText("");
    router.push(`/r/${id}`);
  };

  return (
    <Flex flexGrow={1} maxWidth={user ? "auto" : "600px"} align="center" position="relative">
      <InputGroup>
        <InputLeftElement pointerEvents="none" color="faint">
          <SearchIcon />
        </InputLeftElement>
        <Input
          type="search"
          aria-label="Search communities"
          placeholder="Search communities"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && ids[0]) go(ids[0]);
            if (e.key === "Escape") setText("");
          }}
          borderRadius="full"
          bg="subtle"
          borderColor="transparent"
          _hover={{ borderColor: "line" }}
          _focusVisible={{ bg: "card", borderColor: "accent", boxShadow: "0 0 0 1px var(--chakra-colors-accent)" }}
        />
      </InputGroup>
      {q && (
        <Box
          position="absolute"
          top="44px"
          left={0}
          right={0}
          bg="card"
          border="1px solid"
          borderColor="line"
          borderRadius="12px"
          boxShadow="lg"
          py={1}
          zIndex={20}
        >
          <Text srOnly aria-live="polite">
            {results.q === q ? `${ids.length} communities found` : ""}
          </Text>
          {ids.length ? (
            <List>
              {ids.map((id) => (
                <ListItem key={id}>
                  <Box
                    as={Link}
                    href={`/r/${id}`}
                    display="block"
                    px={3}
                    py={2}
                    fontSize="sm"
                    _hover={{ bg: "subtle" }}
                    onClick={() => setText("")}
                  >
                    r/{id}
                  </Box>
                </ListItem>
              ))}
            </List>
          ) : (
            <Text px={3} py={2} fontSize="sm" color="muted">
              {results.q === q ? `No communities start with “${q}”` : "Searching…"}
            </Text>
          )}
        </Box>
      )}
    </Flex>
  );
};
export default SearchInput;
