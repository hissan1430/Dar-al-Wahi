import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-[2px] bg-[#222222] border border-[#B2A07A]/50 px-4 py-2 text-xs font-medium text-white shadow-md">
      <WifiOff className="w-3.5 h-3.5 text-[#B2A07A]" />
      <span>Offline Mode &middot; Reading from cache</span>
    </div>
  );
};
