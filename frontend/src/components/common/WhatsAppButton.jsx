import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function WhatsAppButton() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);

  const phone = (settings?.whatsappNumber || '').replace(/\D/g, '');
  const quickTopics = [
    {
      label: 'Ask about a product',
      text: 'Hi SHOPPING FOR YOU! I would like to know more about a product.',
    },
    {
      label: 'Check stock availability',
      text: 'Hi SHOPPING FOR YOU! Could you please check availability for an item?',
    },
    {
      label: 'Track or ask about my order',
      text: 'Hi SHOPPING FOR YOU! I need help with my order.',
    },
  ];

  const openWhatsApp = (message) => {
    if (!phone) {
      window.location.href = '/contact';
      return;
    }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-72 rounded-2xl bg-surface border border-border shadow-soft p-4">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-border">
            <div>
              <p className="text-sm font-bold text-text-main">
                WhatsApp Support
              </p>
              <p className="text-[11px] text-text-muted">
                SHOPPING FOR YOU Customer Care
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 text-text-muted hover:text-text-main"
              aria-label="Close WhatsApp menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!phone ? (
            <p className="text-xs text-text-muted">
              WhatsApp Business number can be configured in Admin &gt; Store
              Settings. Use the Contact page in the meantime.
            </p>
          ) : (
            <div className="space-y-2">
              {quickTopics.map((topic) => (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => openWhatsApp(topic.text)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-bg hover:bg-secondary-soft/40 text-xs font-medium text-text-main transition-colors text-left"
                >
                  <span>{topic.label}</span>
                  <Send className="w-3.5 h-3.5 text-primary-dark shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="WhatsApp Customer Support"
        className="w-13 h-13 p-3.5 rounded-full bg-[#25D366] text-white shadow-soft hover:scale-105 transition-transform flex items-center justify-center"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
}
