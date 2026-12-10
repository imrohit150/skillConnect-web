"use client";

import { Loader2, Sparkles, Wifi, WifiOff } from "lucide-react";
import { ConversationHistory } from "@/components/conversation-history";
import { MessageComposer } from "@/components/message-composer";
import { Button } from "@/components/ui/button";
import type { ChatControls } from "@/hooks/use-chat-socket";
import { useConversationIcebreakers } from "@/hooks/use-conversations";
import { cn } from "@/lib/utils";

type ConversationSessionProps = {
  conversationId: string;
  currentUserId?: string;
  otherUserName: string;
  canMessage: boolean;
  chat: ChatControls;
};

const connectionLabels = {
  connecting: "Connecting to chat…",
  joining: "Joining conversation…",
  ready: "Chat connected",
  disconnected: "Chat disconnected",
  error: "Chat connection unavailable",
};

export function ConversationSession({ conversationId, currentUserId, otherUserName, canMessage, chat }: ConversationSessionProps) {
  const { status, error, retry, sendMessage } = chat;
  const icebreakers = useConversationIcebreakers(conversationId);
  const pending = status === "connecting" || status === "joining";
  const canRetry = status === "error" || status === "disconnected";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b bg-white/40 px-4 py-2.5 text-xs sm:px-5">
        <p role="status" className={cn("flex items-center gap-1.5 text-muted-foreground", status === "ready" && "text-emerald-700")}>
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : status === "ready" ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
          {connectionLabels[status]}
        </p>
        {canRetry && <Button onClick={retry} variant="outline" size="xs" className="ml-auto cursor-pointer rounded-lg bg-white">Reconnect</Button>}
        {error && <p role="alert" className="w-full leading-relaxed text-destructive">{error}</p>}
      </div>
      <ConversationHistory conversationId={conversationId} currentUserId={currentUserId} otherUserName={otherUserName} />
      {canMessage ? (
        <>
          <div className="shrink-0 border-t bg-white/40 px-3 py-2.5 sm:px-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={icebreakers.isPending}
                onClick={() => icebreakers.mutate()}
                className="cursor-pointer gap-2 rounded-xl bg-white"
              >
                {icebreakers.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {icebreakers.isPending ? "Generating starters…" : "Suggest conversation starters"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Uses profile skills and interests with Gemini; chat history isn’t sent.
              </p>
            </div>
            {icebreakers.isError && (
              <p role="alert" className="mt-2 text-xs text-destructive">{icebreakers.error.message}</p>
            )}
          </div>
          <MessageComposer
            canSend={status === "ready"}
            otherUserName={otherUserName}
            onSend={sendMessage}
            suggestions={icebreakers.data}
          />
        </>
      ) : (
        <p role="status" className="shrink-0 border-t bg-white/65 p-4 text-center text-sm text-muted-foreground">You’re no longer connected. Reconnect with this developer to send messages.</p>
      )}
    </div>
  );
}
