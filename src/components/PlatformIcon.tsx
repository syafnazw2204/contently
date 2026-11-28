import { Globe, Instagram, Video, Youtube } from 'lucide-react';
import { Platform } from '../types/content';

interface PlatformIconProps {
  platform: Platform;
  className?: string;
}

export function PlatformIcon({ platform, className = 'w-4 h-4' }: PlatformIconProps) {
  switch (platform) {
    case 'Instagram':
      return <Instagram className={className} />;
    case 'YouTube':
      return <Youtube className={className} />;
    case 'Website':
      return <Globe className={className} />;
    case 'TikTok':
      return <Video className={className} />;
  }
}
