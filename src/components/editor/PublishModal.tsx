'use client';

import { useState } from 'react';
import {
  RiCheckboxCircleFill,
  RiFileCopyLine,
  RiExternalLinkLine,
  RiCloseLine,
  RiLoader4Line,
  RiErrorWarningFill,
} from 'react-icons/ri';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'publishing' | 'success' | 'error';
  siteUrl?: string;
  errorMessage?: string;
}

export default function PublishModal({
  isOpen,
  onClose,
  status,
  siteUrl,
  errorMessage,
}: PublishModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    if (!siteUrl) return;
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleOpenSite = () => {
    if (!siteUrl) return;
    window.open(siteUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-700">
          <h2 className="text-lg font-semibold text-white">
            {status === 'publishing' && 'Publishing...'}
            {status === 'success' && 'Site Published!'}
            {status === 'error' && 'Publish Failed'}
          </h2>
          {status !== 'publishing' && (
            <button
              onClick={onClose}
              className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <RiCloseLine size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Publishing state */}
          {status === 'publishing' && (
            <div className="flex flex-col items-center py-8">
              <RiLoader4Line size={48} className="text-blue-500 animate-spin mb-4" />
              <p className="text-zinc-400 text-sm">Generating and deploying your site...</p>
            </div>
          )}

          {/* Success state */}
          {status === 'success' && siteUrl && (
            <div className="space-y-5">
              {/* Success icon and message */}
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  <RiCheckboxCircleFill size={40} className="text-green-500" />
                </div>
                <p className="text-zinc-300 text-sm">
                  Your site is now live and accessible at:
                </p>
              </div>

              {/* URL display */}
              <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={siteUrl}
                    readOnly
                    className="flex-1 bg-transparent text-blue-400 text-sm outline-none select-all"
                  />
                  <button
                    onClick={handleCopyLink}
                    className={`p-2 rounded-lg transition-colors ${
                      copied
                        ? 'bg-green-500/20 text-green-400'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-700'
                    }`}
                    title={copied ? 'Copied!' : 'Copy link'}
                  >
                    <RiFileCopyLine size={18} />
                  </button>
                </div>
                {copied && (
                  <p className="text-green-400 text-xs mt-2">Link copied to clipboard!</p>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleCopyLink}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors text-sm font-medium"
                >
                  <RiFileCopyLine size={16} />
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <button
                  onClick={handleOpenSite}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                >
                  <RiExternalLinkLine size={16} />
                  Open Site
                </button>
              </div>

              {/* Additional info */}
              <p className="text-zinc-500 text-xs text-center">
                Share this link with anyone to let them view your site.
              </p>
            </div>
          )}

          {/* Error state */}
          {status === 'error' && (
            <div className="space-y-5">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                  <RiErrorWarningFill size={40} className="text-red-500" />
                </div>
                <p className="text-zinc-300 text-sm mb-2">
                  Something went wrong while publishing your site.
                </p>
                {errorMessage && (
                  <p className="text-red-400 text-xs bg-red-500/10 px-3 py-2 rounded-lg">
                    {errorMessage}
                  </p>
                )}
              </div>

              <button
                onClick={onClose}
                className="w-full px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors text-sm font-medium"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
