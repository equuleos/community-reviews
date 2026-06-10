import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Search, ArrowLeft, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import SEO from '@/components/shared/SEO';

export default function Messages() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [selectedConversation, setSelectedConversation] = useState(searchParams.get('to') || null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  // When opening a new conversation from a profile link (?to=userId),
  // there are no existing messages yet, so we need to load the profile.
  const { data: recipientUsers = [] } = useQuery({
    queryKey: ['recipient-profile', selectedConversation],
    queryFn: () => db.entities.User.filter({ id: selectedConversation }, '', 1),
    enabled: !!selectedConversation,
    staleTime: 60_000,
  });
  const recipientProfile = recipientUsers[0];

  const { data: sentMessages = [] } = useQuery({
    queryKey: ['sent-messages', user?.id],
    queryFn: () => db.entities.Message.filter({ sender_id: user.id }, '-created_date', 100),
    enabled: !!user?.id,
  });

  const { data: receivedMessages = [] } = useQuery({
    queryKey: ['received-messages', user?.id],
    queryFn: () => db.entities.Message.filter({ recipient_id: user.id }, '-created_date', 100),
    enabled: !!user?.id,
  });

  const allMessages = [...sentMessages, ...receivedMessages].sort((a, b) =>
    new Date(a.created_date) - new Date(b.created_date)
  );

  // Group by conversations
  const conversations = {};
  allMessages.forEach(msg => {
    const otherId = msg.sender_id === user?.id ? msg.recipient_id : msg.sender_id;
    const otherName = msg.sender_id === user?.id ? msg.recipient_name : msg.sender_name;
    const otherAvatar = msg.sender_id === user?.id ? '' : (msg.sender_avatar || '');
    if (!conversations[otherId]) {
      conversations[otherId] = { id: otherId, name: otherName, avatar: otherAvatar, messages: [], lastMessage: null };
    }
    conversations[otherId].messages.push(msg);
    if (!conversations[otherId].lastMessage || new Date(msg.created_date) > new Date(conversations[otherId].lastMessage.created_date)) {
      conversations[otherId].lastMessage = msg;
    }
  });

  const conversationList = Object.values(conversations).sort((a, b) =>
    new Date(b.lastMessage?.created_date || 0) - new Date(a.lastMessage?.created_date || 0)
  );

  const activeMessages = selectedConversation ? (conversations[selectedConversation]?.messages || []) : [];
  const activePerson = conversations[selectedConversation] ?? (
    recipientProfile
      ? { id: selectedConversation, name: recipientProfile.full_name || recipientProfile.username || 'User', avatar: recipientProfile.avatar_url || '', messages: [], lastMessage: null }
      : null
  );

  const sendMutation = useMutation({
    mutationFn: (data) => db.entities.Message.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sent-messages'] });
      setMessageText('');
    },
  });

  const handleSend = () => {
    if (!messageText.trim() || !selectedConversation) return;
    sendMutation.mutate({
      sender_id: user.id,
      sender_name: user.full_name || 'User',
      sender_avatar: user.avatar_url || '',
      recipient_id: selectedConversation,
      recipient_name: activePerson?.name || 'User',
      content: messageText.trim(),
      conversation_id: [user.id, selectedConversation].sort().join('-'),
    });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <SEO title="Messages" noindex />
      <div className="bg-card rounded-xl border border-border overflow-hidden h-[calc(100vh-120px)]">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Conversation List */}
          <div className={cn(
            "border-r border-border flex flex-col",
            selectedConversation ? "hidden md:flex" : "flex"
          )}>
            <div className="p-4 border-b border-border">
              <h2 className="font-heading font-semibold text-lg mb-3">Messages</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-secondary border-0" />
              </div>
            </div>
            <ScrollArea className="flex-1">
              {conversationList.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No conversations yet</p>
                </div>
              ) : (
                conversationList.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors text-left",
                      selectedConversation === conv.id && "bg-secondary"
                    )}
                  >
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage src={conv.avatar} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {(conv.name || '?')[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{conv.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{conv.lastMessage?.content}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {conv.lastMessage?.created_date ? formatDistanceToNow(new Date(conv.lastMessage.created_date), { addSuffix: false }) : ''}
                    </span>
                  </button>
                ))
              )}
            </ScrollArea>
          </div>

          {/* Chat Area */}
          <div className={cn(
            "md:col-span-2 flex flex-col",
            !selectedConversation ? "hidden md:flex" : "flex"
          )}>
            {selectedConversation ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelectedConversation(null)}>
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={activePerson?.avatar} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {(activePerson?.name || '?')[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{activePerson?.name || 'User'}</span>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-3">
                    {activeMessages.map(msg => (
                      <div key={msg.id} className={cn("flex", msg.sender_id === user.id ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[75%] rounded-2xl px-4 py-2.5",
                          msg.sender_id === user.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary"
                        )}>
                          <p className="text-sm">{msg.content}</p>
                          <p className={cn(
                            "text-[10px] mt-1",
                            msg.sender_id === user.id ? "text-primary-foreground/60" : "text-muted-foreground"
                          )}>
                            {msg.created_date ? formatDistanceToNow(new Date(msg.created_date), { addSuffix: true }) : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      className="bg-secondary border-0"
                    />
                    <Button onClick={handleSend} disabled={!messageText.trim() || sendMutation.isPending}>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}