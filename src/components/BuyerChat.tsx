import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { fetchUserChat, sendUserMessage, type UserChat } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { MessageCircle, Send, ArrowLeft, Clock } from 'lucide-react';

const formatDate = (value: string) => {
  return new Date(value).toLocaleString();
};

const BuyerChat = () => {
  const { chatId } = useParams<{ chatId: string }>();
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState('');

  const { data: chatData, isLoading } = useQuery({
    queryKey: ['user-chat', chatId],
    enabled: Boolean(token && chatId),
    queryFn: () => fetchUserChat(token ?? '', chatId!),
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: ({ chatId, message }: { chatId: string; message: string }) =>
      sendUserMessage(token ?? '', chatId, message),
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['user-chat', chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      toast.success('Message sent');
    },
    onError: (error: unknown) => {
      toast.error(error instanceof Error ? error.message : 'Failed to send message');
    },
  });

  const handleSendMessage = () => {
    if (!chatId || !newMessage.trim()) return;
    sendMessageMutation.mutate({ chatId, message: newMessage.trim() });
  };

  const chat = chatData?.chat;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-40">
          <div className="container mx-auto px-4 py-6 flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-foreground">
              <span className="text-primary">Profit</span>Cruiser
            </Link>
            <Link to="/account">
              <Button variant="outline">Back to Account</Button>
            </Link>
          </div>
        </header>
        <main className="container mx-auto px-4 py-12">
          <div className="glass-card rounded-2xl border border-border/60 p-6">
            <div className="animate-pulse text-sm uppercase tracking-[0.3em] text-muted-foreground">
              Loading chat...
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-40">
          <div className="container mx-auto px-4 py-6 flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-foreground">
              <span className="text-primary">Profit</span>Cruiser
            </Link>
            <Link to="/account">
              <Button variant="outline">Back to Account</Button>
            </Link>
          </div>
        </header>
        <main className="container mx-auto px-4 py-12">
          <div className="glass-card rounded-2xl border border-border/60 p-6">
            <div className="text-center text-muted-foreground">
              <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Chat not found</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const isUserMessage = (author: string) => {
    return author !== 'admin' && author !== 'system' && author === user?.id;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-foreground">
            <span className="text-primary">Profit</span>Cruiser
          </Link>
          <Link to="/account">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Account
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="glass-card rounded-2xl border border-border/60 p-6">
          {/* Chat Header */}
          <div className="mb-6 pb-6 border-b border-border/60">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="text-xl font-semibold">Order {chat.orderId}</h2>
                  <p className="text-sm text-muted-foreground">
                    Chat with support team
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={chat.status === 'open' ? 'default' : 'secondary'}>
                  {chat.status === 'open' ? 'Open' : 'Closed'}
                </Badge>
                {chat.responseMinutes && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Responded in {chat.responseMinutes}min
                  </div>
                )}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              Last activity: {formatDate(chat.lastActivityAt)}
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="h-[500px] mb-6">
            <div className="space-y-4 pr-4">
              {chat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    isUserMessage(message.author) ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.author === 'admin'
                        ? 'bg-primary text-primary-foreground'
                        : message.author === 'system'
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-background border border-border/60'
                    }`}
                  >
                    <div className="text-sm font-medium mb-1">
                      {message.author === 'admin'
                        ? 'Admin'
                        : message.author === 'system'
                        ? 'System'
                        : 'You'}
                    </div>
                    <div className="text-sm">{message.body}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {formatDate(message.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Message Input */}
          {chat.status === 'open' ? (
            <div className="border-t border-border/60 pt-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="min-h-[60px] resize-none"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  size="sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="border-t border-border/60 pt-4">
              <div className="text-center text-sm text-muted-foreground">
                This chat is closed. You can no longer send messages.
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default BuyerChat;

