import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function AnnouncementBar() {
  const { settings } = useStore();
  const messages = settings?.announcements?.length
    ? settings.announcements
    : ['Welcome to Shopping For You!'];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="bg-primary text-primary-contrast text-xs sm:text-sm py-2 px-4 text-center font-medium">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 shrink-0 opacity-90" />
        <span className="truncate">{messages[index]}</span>
      </div>
    </div>
  );
}
