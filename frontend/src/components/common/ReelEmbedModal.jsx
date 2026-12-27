import { X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function getInstagramEmbedUrl(reelUrl) {
  if (!reelUrl) return null;
  const match = reelUrl.match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/);
  if (!match) return null;
  return `https://www.instagram.com/reel/${match[1]}/embed/`;
}

export default function ReelEmbedModal({ reel, onClose }) {
  if (!reel) return null;
  const embedUrl = getInstagramEmbedUrl(reel.reelUrl);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-surface rounded-3xl border border-border shadow-soft overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
            <p className="font-display font-bold text-sm text-text-main truncate">
              {reel.title}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={reel.reelUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
              >
                Instagram <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close reel"
                className="p-1.5 rounded-full hover:bg-bg text-text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="aspect-[9/14] bg-black">
            {reel.videoUrl ? (
              <video
                src={reel.videoUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : embedUrl ? (
              <iframe
                src={embedUrl}
                title={reel.title}
                sandbox="allow-scripts allow-same-origin allow-presentation"
                className="w-full h-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
                <p className="text-sm">Open this Reel directly on Instagram:</p>
                <a
                  href={reel.reelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-primary text-primary-contrast text-xs font-semibold"
                >
                  Open Instagram Reel
                </a>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
