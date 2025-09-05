import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from 'react-query';
import { 
  Send, 
  Mic, 
  MicOff, 
  Camera, 
  Image as ImageIcon,
  Loader2,
  Bot,
  User
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import toast from 'react-hot-toast';

const Chat = () => {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const { data: conversations, refetch } = useQuery(
    ['conversations', sessionId],
    () => axios.get(`/api/ai/conversations?sessionId=${sessionId}`).then(res => res.data.data),
    {
      enabled: !!sessionId,
    }
  );

  const sendMessageMutation = useMutation(
    (messageData) => axios.post('/api/ai/chat', messageData),
    {
      onSuccess: () => {
        refetch();
        setIsProcessing(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send message');
        setIsProcessing(false);
      }
    }
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversations]);

  useEffect(() => {
    if (!sessionId) {
      setSessionId(`session_${Date.now()}_${user?.id}`);
    }
  }, [sessionId, user?.id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || isProcessing) return;

    const messageText = message.trim();
    setMessage('');
    setIsProcessing(true);

    try {
      await sendMessageMutation.mutateAsync({
        message: messageText,
        sessionId
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      toast.error('Speech recognition failed');
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast.error('Image size must be less than 10MB');
      return;
    }

    // TODO: Implement image upload and food recognition
    toast.success('Image upload feature coming soon!');
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const getCurrentConversation = () => {
    if (!conversations || !sessionId) return [];
    return conversations[sessionId] || [];
  };

  const currentConversation = getCurrentConversation();

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white rounded-t-2xl border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-aura-purple to-aura-blue rounded-lg">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Aura AI</h1>
            <p className="text-sm text-gray-500">
              {isConnected ? 'Online' : 'Connecting...'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
        <div className="space-y-4">
          {currentConversation.length === 0 ? (
            <div className="text-center py-12">
              <div className="p-4 bg-gradient-to-r from-aura-purple to-aura-blue rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welcome to Aura AI! 👋
              </h3>
              <p className="text-gray-600 mb-6">
                I'm your AI health companion. I can help you log food, track activities, 
                provide insights, and answer health-related questions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-md mx-auto">
                <button
                  onClick={() => setMessage("Log my breakfast")}
                  className="p-3 bg-white rounded-lg border border-gray-200 hover:border-aura-blue transition-colors text-left"
                >
                  <p className="font-medium text-gray-900">Log Food</p>
                  <p className="text-sm text-gray-500">"I had oatmeal with berries"</p>
                </button>
                <button
                  onClick={() => setMessage("How am I doing today?")}
                  className="p-3 bg-white rounded-lg border border-gray-200 hover:border-aura-blue transition-colors text-left"
                >
                  <p className="font-medium text-gray-900">Get Insights</p>
                  <p className="text-sm text-gray-500">"Show me my progress"</p>
                </button>
                <button
                  onClick={() => setMessage("Generate a workout")}
                  className="p-3 bg-white rounded-lg border border-gray-200 hover:border-aura-blue transition-colors text-left"
                >
                  <p className="font-medium text-gray-900">Fitness</p>
                  <p className="text-sm text-gray-500">"Create a workout plan"</p>
                </button>
                <button
                  onClick={() => setMessage("What should I eat?")}
                  className="p-3 bg-white rounded-lg border border-gray-200 hover:border-aura-blue transition-colors text-left"
                >
                  <p className="font-medium text-gray-900">Meal Planning</p>
                  <p className="text-sm text-gray-500">"Suggest healthy meals"</p>
                </button>
              </div>
            </div>
          ) : (
            currentConversation.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.message_type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                    msg.message_type === 'user'
                      ? 'bg-aura-blue text-white rounded-br-md'
                      : 'bg-white text-gray-900 rounded-bl-md border border-gray-200'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {msg.message_type === 'ai' && (
                      <Bot className="h-4 w-4 mt-1 text-aura-purple flex-shrink-0" />
                    )}
                    {msg.message_type === 'user' && (
                      <User className="h-4 w-4 mt-1 text-white flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm whitespace-pre-wrap">{msg.message_content}</p>
                      <p className={`text-xs mt-1 ${
                        msg.message_type === 'user' ? 'text-white/70' : 'text-gray-500'
                      }`}>
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-900 rounded-2xl rounded-bl-md border border-gray-200 px-4 py-3 max-w-xs">
                <div className="flex items-center space-x-2">
                  <Bot className="h-4 w-4 text-aura-purple" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white rounded-b-2xl border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask Aura anything about your health..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aura-blue focus:border-transparent resize-none"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '120px' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={handleFileUpload}
              className="p-3 text-gray-400 hover:text-gray-600 transition-colors"
              title="Upload image"
            >
              <ImageIcon className="h-5 w-5" />
            </button>
            
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={isListening}
              className={`p-3 transition-colors ${
                isListening 
                  ? 'text-aura-red' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
              title="Voice input"
            >
              {isListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>
            
            <button
              type="submit"
              disabled={!message.trim() || isProcessing}
              className="p-3 bg-aura-blue text-white rounded-lg hover:bg-aura-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
        </form>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default Chat;
