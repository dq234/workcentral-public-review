
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Users } from "lucide-react";
import type { ChatSession } from "@/types/chat";

export function ChatMonitoring() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      // Only admins can access all sessions now
      const { data } = await supabase
        .from("chat_sessions")
        .select("*")
        .order("started_at", { ascending: false });

      if (data) {
        const typedSessions: ChatSession[] = data.map(session => ({
          ...session,
          status: session.status as ChatSession['status'],
          metadata: session.metadata as Record<string, any> || {},
          is_typing: session.is_typing || false,
          needs_human_agent: session.needs_human_agent || false,
          started_at: session.started_at || session.created_at || new Date().toISOString(),
          visitor_id: session.visitor_id || '',
        }));
        setSessions(typedSessions);
      }
      setLoading(false);
    };

    fetchSessions();

    // Subscribe to new sessions
    const channel = supabase
      .channel("chat_sessions")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "chat_sessions",
        },
        (payload) => {
          const typedSession: ChatSession = {
            ...(payload.new as any),
            status: (payload.new as any).status as ChatSession['status'],
            metadata: (payload.new as any).metadata as Record<string, any> || {},
            is_typing: (payload.new as any).is_typing || false,
            needs_human_agent: (payload.new as any).needs_human_agent || false,
            started_at: (payload.new as any).started_at || (payload.new as any).created_at || new Date().toISOString(),
            visitor_id: (payload.new as any).visitor_id || '',
          };

          if (payload.eventType === "INSERT") {
            setSessions((prev) => [typedSession, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setSessions((prev) =>
              prev.map((session) =>
                session.id === typedSession.id
                  ? typedSession
                  : session
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleTakeSession = async (sessionId: string) => {
    const { error } = await supabase
      .from("chat_sessions")
      .update({
        assigned_agent_id: (await supabase.auth.getUser()).data.user?.id,
        status: "active" as const,
      })
      .eq("id", sessionId);

    if (error) {
      console.error("Error assigning session:", error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Chat Monitoring</h1>
        <div className="flex items-center gap-4">
          <Badge variant="outline">
            <Users className="w-4 h-4 mr-2" />
            {sessions.filter((s) => s.status === "active").length} Active
          </Badge>
          <Badge variant="outline">
            <MessageSquare className="w-4 h-4 mr-2" />
            {sessions.filter((s) => s.status === "waiting").length} Waiting
          </Badge>
        </div>
      </div>

      <Card>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Visitor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell>{session.visitor_id}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        session.status === "active"
                          ? "default"
                          : session.status === "waiting"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {session.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatDistanceToNow(new Date(session.started_at), {
                      addSuffix: true,
                    })}
                  </TableCell>
                  <TableCell>
                    {session.status === "waiting" && (
                      <Button
                        size="sm"
                        onClick={() => handleTakeSession(session.id)}
                      >
                        Take Session
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}
