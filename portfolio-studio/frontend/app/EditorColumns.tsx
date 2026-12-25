import { Box, Group, ScrollArea, Stack } from "@mantine/core";
import type { ReactNode } from "react";

interface EditorColumnsProps {
  sidebar: ReactNode;
  details: ReactNode;
  /** Stays in view above the details while they scroll. */
  preview?: ReactNode;
  sidebarWidth: number;
}

/** Each editor panel owns its vertical scrollbar instead of scrolling the entire workspace. */
export function EditorColumns({ sidebar, details, preview, sidebarWidth }: EditorColumnsProps) {
  return (
    <Group
      align="stretch"
      wrap="nowrap"
      gap="md"
      style={{ height: "calc(100dvh - 90px)", minHeight: 300, overflow: "hidden" }}
    >
      <ScrollArea w={sidebarWidth} h="100%" type="always" scrollbars="y" offsetScrollbars>
        {sidebar}
      </ScrollArea>
      <Stack h="100%" gap="md" style={{ flex: "1 1 0", minWidth: 0 }}>
        {preview && <Box style={{ flex: "0 0 42%", minHeight: 0 }}>{preview}</Box>}
        <ScrollArea
          type="always"
          scrollbars="y"
          offsetScrollbars
          style={{ flex: "1 1 0", minHeight: 0 }}
        >
          {details}
        </ScrollArea>
      </Stack>
    </Group>
  );
}
