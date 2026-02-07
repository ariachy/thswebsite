'use client';

import { useState } from 'react';
import { Send, Loader2, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface LeadReplyBoxProps {
  leadId: string;
  leadType: 'contact' | 'catering';
  leadName: string;
  leadEmail: string;
  defaultSubject: string;
  onReplySent: () => void;
}

export default function LeadReplyBox({
  leadId,
  leadType,
  leadName,
  leadEmail,
  defaultSubject,
  onReplySent,
}: LeadReplyBoxProps) {
  const [expanded, setExpanded] = useState(false);
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSend = async () => {
    if (!message.trim()) return;

    setSending(true);
    setStatus('idle');
    setErrorMsg('');

    try {
      const res = await fetch('/api/leads/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: leadId,
          type: leadType,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send reply');
      }

      setStatus('success');
      setMessage('');
      setExpanded(false);
      onReplySent();

      // Reset success status after 3 seconds
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err?.message || 'Failed to send. Check SMTP settings.');
    } finally {
      setSending(false);
    }
  };

  if (!expanded) {
    return (
      <div className="space-y-2">
        <button
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 text-sm font-medium transition-colors"
        >
          <Send className="w-4 h-4" />
          Reply to {leadName}
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        {status === 'success' && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            Reply sent successfully!
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-gray-50 px-4 py-2.5 border-b">
        <div className="flex items-center gap-2 text-sm">
          <Send className="w-3.5 h-3.5 text-gray-500" />
          <span className="font-medium text-gray-700">Reply to</span>
          <span className="text-gray-500">{leadEmail}</span>
        </div>
        <button
          onClick={() => setExpanded(false)}
          className="p-1 hover:bg-gray-200 rounded transition-colors"
        >
          <ChevronUp className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Subject */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
          />
        </div>

        {/* Message */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder={`Write your reply to ${leadName}...`}
            className="w-full mt-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent resize-y"
          />
        </div>

        {/* Error */}
        {status === 'error' && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2.5 rounded-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {errorMsg}
          </div>
        )}

        {/* Send button */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Sends from {leadType === 'catering' ? 'catering' : 'info'}@thehappysalad.com
          </p>
          <button
            onClick={handleSend}
            disabled={sending || !message.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Reply
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
