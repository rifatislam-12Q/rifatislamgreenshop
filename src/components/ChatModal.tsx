import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Headphones,
  Store,
  CheckCheck,
} from 'lucide-react';
import { ChatMessage, Product } from '../types';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProductForChat?: Product | null;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  isOpen,
  onClose,
  selectedProductForChat,
}) => {
  const [activeChannel, setActiveChannel] = useState<'support' | 'seller'>('seller');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'seller',
      senderName: 'Green Valley Farms',
      senderAvatar:
        'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=80&auto=format&fit=crop&q=80',
      text: 'আসসালামু আলাইকুম! Green Valley Farms এ আপনাকে স্বাগতম। আমাদের অর্গানিক গ্রিন টি এবং মাটির পাত্র সম্পর্কে কোনো কিছু জানতে চান? আমরা সারাদেশে ক্যাশ অন ডেলিভারিতে পণ্য পৌঁছে দিই।',
      time: '10:00 AM',
    },
    {
      id: 'm2',
      sender: 'support',
      senderName: 'GreenShop Helpdesk',
      senderAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      text: 'হ্যালো! অর্ডার, বিকাশ/নগদ পেমেন্ট, ডেলিভারি সময় বা রিটার্ন পলিসি সম্পর্কে যেকোনো প্রশ্ন করুন।',
      time: '10:05 AM',
    },
  ]);

  const quickPrompts = [
    'অর্ডার ডেলিভারি হতে কত দিন লাগে?',
    'ক্যাশ অন ডেলিভারি বা বিকাশ নেওয়া হয়?',
    'গ্রিন টি কি ১০০% অর্গানিক?',
    'মাটির পাত্র কি গরম চায়ে ফাটবে না?',
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (selectedProductForChat) {
      setMessages((prev) => [
        ...prev,
        {
          id: `prod-inq-${Date.now()}`,
          sender: 'user',
          senderName: 'You',
          senderAvatar:
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80',
          text: `"${selectedProductForChat.title}" (৳ ${selectedProductForChat.price}) সম্পর্কে বিস্তারিত জানতে চাই।`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          productRef: {
            title: selectedProductForChat.title,
            price: selectedProductForChat.price,
            image: selectedProductForChat.image,
          },
        },
      ]);

      setIsTyping(true);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender: 'seller',
            senderName: 'Green Valley Farms',
            senderAvatar:
              'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=80&auto=format&fit=crop&q=80',
            text: `জি, "${selectedProductForChat.title}" বর্তমানে আমাদের স্টকে আছে। এটি ১০০% খাঁটি ও প্রাকৃতিক। আপনি চাইলে এখনই অর্ডার কনফার্ম করতে পারেন।`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setIsTyping(false);
      }, 1000);
    }
  }, [selectedProductForChat]);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      senderName: 'You',
      senderAvatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    setIsTyping(true);
    setTimeout(() => {
      let replyText =
        'ধন্যবাদ আপনার মেসেজের জন্য! আমাদের প্রতিনিধি খুব দ্রুত যোগাযোগ করছেন। ঢাকার ভেতরে ২৪-৪৮ ঘণ্টা এবং ঢাকার বাইরে ২-৩ দিনে ডেলিভারি পৌঁছে যাবে।';

      const lower = text.toLowerCase();
      if (lower.includes('ক্যাশ') || lower.includes('cod') || lower.includes('bkash') || lower.includes('বিকাশ') || lower.includes('payment')) {
        replyText =
          'হ্যাঁ, আমরা ক্যাশ অন ডেলিভারি, বিকাশ, নগদ এবং রকেট পেমেন্ট সাপোর্ট করি। পণ্য হাতে পেয়ে চেক করে টাকা দিতে পারবেন।';
      } else if (lower.includes('অর্গানিক') || lower.includes('tea') || lower.includes('টি')) {
        replyText =
          'আমাদের সকল গ্রিন টি সরাসরি শ্রীমঙ্গলের বিশ্বস্ত অর্গানিক বাগান থেকে সংগৃহীত। এতে কোনো কেমিক্যাল নেই।';
      } else if (lower.includes('পাত্র') || lower.includes('pottery') || lower.includes('ফাটবে')) {
        replyText =
          'আমাদের টেরাকোটা ও সিরামিক পট উচ্চ তাপমাত্রায় ওভেন বেকড। ফুটন্ত চা ও কফির জন্য সম্পূর্ণ নিরাপদ।';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: activeChannel === 'seller' ? 'seller' : 'support',
          senderName:
            activeChannel === 'seller' ? 'Green Valley Farms' : 'GreenShop Support',
          senderAvatar:
            activeChannel === 'seller'
              ? 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=80&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-[2px]">
      <div
        id="chat-modal-window"
        className="relative w-full max-w-lg h-[600px] max-h-[90vh] bg-[#0c1712] border border-emerald-800/60 rounded-xl flex flex-col shadow-2xl overflow-hidden text-neutral-100"
      >
        {/* Header */}
        <div className="p-4 bg-[#09120d] border-b border-emerald-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">GreenShop Live Chat</h3>
              <p className="text-xs text-neutral-400">সেলার ও কাস্টমার সাপোর্ট</p>
            </div>
          </div>

          <button
            id="close-chat-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Switcher */}
        <div className="flex items-center px-4 py-2 bg-[#08100c] border-b border-emerald-900/50 gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveChannel('seller')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeChannel === 'seller'
                ? 'bg-emerald-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-emerald-950/60'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Green Valley Farms</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveChannel('support')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeChannel === 'support'
                ? 'bg-emerald-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-emerald-950/60'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Support Helpdesk</span>
          </button>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#070d0a]">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {!isUser && (
                  <img
                    src={msg.senderAvatar}
                    alt={msg.senderName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover mt-1 shrink-0 border border-emerald-900/60"
                  />
                )}

                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-emerald-600 text-white rounded-tr-xs'
                      : 'bg-[#0e1914] text-neutral-200 border border-emerald-900/50 rounded-tl-xs'
                  }`}
                >
                  {!isUser && (
                    <div className="text-[11px] font-semibold text-emerald-400 mb-1">
                      {msg.senderName}
                    </div>
                  )}

                  {msg.productRef && (
                    <div className="mb-2 p-2 rounded-lg bg-black/25 flex items-center gap-2">
                      <img
                        src={msg.productRef.image}
                        alt={msg.productRef.title}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded object-cover"
                      />
                      <div className="overflow-hidden">
                        <p className="text-[11px] font-medium text-white truncate">
                          {msg.productRef.title}
                        </p>
                        <p className="text-[10px] text-emerald-100">৳ {msg.productRef.price}</p>
                      </div>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`mt-1 text-[10px] flex items-center justify-end gap-1 ${
                      isUser ? 'text-emerald-100' : 'text-neutral-500'
                    }`}
                  >
                    <span>{msg.time}</span>
                    {isUser && <CheckCheck className="w-3 h-3" />}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="text-[11px] text-emerald-400/80 pl-2">টাইপ করা হচ্ছে...</div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-3 py-2 bg-[#09120d] border-t border-emerald-900/50 overflow-x-auto flex items-center gap-1.5 scrollbar-none">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0e1914] hover:bg-emerald-950/80 text-neutral-300 border border-emerald-900/50 whitespace-nowrap transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 bg-[#09120d] border-t border-emerald-900/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="chat-message-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="আপনার মেসেজ লিখুন..."
              className="flex-1 bg-[#08100c] text-white text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-emerald-900/60 focus:border-emerald-500 focus:outline-none"
            />
            <button
              id="send-chat-msg-btn"
              type="submit"
              disabled={!inputText.trim()}
              className="w-9 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
