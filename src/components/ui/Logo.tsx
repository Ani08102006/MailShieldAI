import React from 'react';
import { Shield, Mail, CheckCircle } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
}

export function Logo({ className = '', size = 'md', withText = true }: LogoProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const iconSizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  };

  const shieldSize = sizeClasses[size];
  const mailSize = iconSizeClasses[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`relative flex items-center justify-center bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg shadow-lg shadow-cyan-500/20 dark:shadow-cyan-500/10 ${shieldSize}`}>
        <Shield className="absolute inset-0 text-white/20 w-full h-full p-1" />
        <Mail className={`text-white z-10 relative ${mailSize}`} />
        <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full">
          <CheckCircle className={`text-cyan-500 bg-white dark:bg-slate-900 rounded-full ${size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'}`} />
        </div>
      </div>
      {withText && (
        <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl'}`}>
          MailShield<span className="text-cyan-500">AI</span>
        </span>
      )}
    </div>
  );
}
