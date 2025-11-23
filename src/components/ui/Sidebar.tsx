import React from 'react';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, children, className }) => {
  return (
    <>
      {/* 遮罩层 */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* 侧边栏 */}
      <div className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out',
        {
          'translate-x-0': isOpen,
          '-translate-x-full': !isOpen,
        },
        'lg:translate-x-0 lg:static lg:inset-0',
        className
      )}>
        <div className="flex flex-col h-full">
          {children}
        </div>
      </div>
    </>
  );
};

interface SidebarHeaderProps {
  children: React.ReactNode;
  className?: string;
}

const SidebarHeader: React.FC<SidebarHeaderProps> = ({ children, className }) => {
  return (
    <div className={clsx('p-4 border-b border-gray-200', className)}>
      {children}
    </div>
  );
};

interface SidebarContentProps {
  children: React.ReactNode;
  className?: string;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ children, className }) => {
  return (
    <div className={clsx('flex-1 overflow-y-auto p-4', className)}>
      {children}
    </div>
  );
};

interface SidebarFooterProps {
  children: React.ReactNode;
  className?: string;
}

const SidebarFooter: React.FC<SidebarFooterProps> = ({ children, className }) => {
  return (
    <div className={clsx('p-4 border-t border-gray-200', className)}>
      {children}
    </div>
  );
};

interface SidebarItemProps {
  children: React.ReactNode;
  href?: string;
  active?: boolean;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ 
  children, 
  href, 
  active = false, 
  icon, 
  onClick, 
  className 
}) => {
  const baseClasses = 'flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200';
  const activeClasses = 'bg-blue-100 text-blue-700';
  const inactiveClasses = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900';

  const classes = clsx(
    baseClasses,
    active ? activeClasses : inactiveClasses,
    className
  );

  const content = (
    <>
      {icon && <span className="flex-shrink-0 h-5 w-5">{icon}</span>}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <button className={clsx(classes, 'w-full text-left')} onClick={onClick}>
      {content}
    </button>
  );
};

interface SidebarSectionProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({ title, children, className }) => {
  return (
    <div className={clsx('space-y-2', className)}>
      {title && (
        <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};

export { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarItem, SidebarSection };