import React, { useEffect, useState } from "react";
import { Box, Button, Flex, Icon, Text } from "@chakra-ui/react";
import { HiSparkles } from "react-icons/hi";

type SummarizerApi = {
  availability: () => Promise<string>;
  create: (options: object) => Promise<{
    summarize: (text: string) => Promise<string>;
    destroy: () => void;
  }>;
};

// Chrome's built-in, on-device Summarizer API: free, private, no key. Hidden where unsupported.
const getApi = () =>
  typeof self === "undefined"
    ? undefined
    : (self as unknown as { Summarizer?: SummarizerApi }).Summarizer;

type Result =
  | { status: "idle" }
  | { status: "working"; progress: number | null }
  | { status: "done"; summary: string }
  | { status: "error"; message: string };

const SummarizeThread: React.FC<{ text: string }> = ({ text }) => {
  const [availability, setAvailability] = useState("checking");
  const [result, setResult] = useState<Result>({ status: "idle" });

  useEffect(() => {
    const api = getApi();
    let live = true;
    (api ? api.availability() : Promise.resolve("unavailable")).then(
      (a) => live && setAvailability(a),
      () => live && setAvailability("unavailable")
    );
    return () => {
      live = false;
    };
  }, []);

  if (availability === "unavailable" || availability === "checking") return null;

  const summarize = async () => {
    setResult({ status: "working", progress: availability === "available" ? null : 0 });
    try {
      const summarizer = await getApi()!.create({
        type: "key-points",
        format: "plain-text",
        length: "short",
        sharedContext: "A discussion thread: an original post followed by replies.",
        monitor(m: EventTarget) {
          m.addEventListener("downloadprogress", (e) =>
            setResult({ status: "working", progress: (e as ProgressEvent).loaded })
          );
        },
      });
      const summary = await summarizer.summarize(text);
      summarizer.destroy();
      setAvailability("available");
      setResult({ status: "done", summary });
    } catch (error: any) {
      setResult({ status: "error", message: error?.message || "Summary failed" });
    }
  };

  return (
    <Box border="1px solid" borderColor="line" borderRadius="12px" bg="subtle" p={3}>
      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
        <Text fontSize="xs" color="muted">
          Runs in Chrome on your device. The thread never leaves this browser.
        </Text>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Icon as={HiSparkles} />}
          onClick={summarize}
          isDisabled={result.status === "working"}
        >
          {result.status === "working"
            ? result.progress != null
              ? `Downloading model… ${Math.round(result.progress * 100)}%`
              : "Summarizing…"
            : "Summarize thread"}
        </Button>
      </Flex>
      {result.status === "done" && (
        <Text mt={3} fontSize="sm" whiteSpace="pre-line" aria-live="polite">
          {result.summary}
        </Text>
      )}
      {result.status === "error" && (
        <Text mt={3} fontSize="sm" color="red.400" role="alert">
          {result.message}
        </Text>
      )}
    </Box>
  );
};
export default SummarizeThread;
