import React from 'react';
import { clsx } from 'clsx';

interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

const Navbar: React.FC<NavbarProps> = ({ children, className }) => {
  return (
    <nav className={clsx('bg-white shadow-sm border-b border-gray-200', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {children}
        </div>
      </div>
    </nav>
  );
};

interface NavbarBrandProps {
  children: React.ReactNode;
  href?: string;
  className?: string;
}

const NavbarBrand: React.FC<NavbarBrandProps> = ({ children, href = '/', className, ...props }) => {
  const Component = href ? 'a' : 'div';
  
  return (
    <Component
      href={href}
      className={clsx('flex-shrink-0 flex items-center', className)}
      {...props}
    >
      {children}
    </Component>
  );
};

interface NavbarNavProps {
  children: React.ReactNode;
  className?: string;
}

const NavbarNav: React.FC<NavbarNavProps> = ({ children, className }) => {
  return (
    <div className={clsx('flex items-center space-x-4', className)}>
      {children}
    </div>
  );
};

interface NavbarItemProps {
  children: React.ReactNode;
  href?: string;
  active?: boolean;
  className?: string;
}

const NavbarItem: React.FC<NavbarItemProps> = ({ children, href, active = false, className, ...props }) => {
  const baseClasses = 'px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200';
  const activeClasses = 'bg-blue-100 text-blue-700';
  const inactiveClasses = 'text-gray-500 hover:text-gray-700 hover:bg-gray-100';

  const classes = clsx(
    baseClasses,
    active ? activeClasses : inactiveClasses,
    className
  );

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

interface NavbarDropdownProps {
  children: React.ReactNode;
  trigger: React.ReactNode;
  className?: string;
}

const NavbarDropdown: React.FC<NavbarDropdownProps> = ({ children, trigger, className }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        {trigger}
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      
      {isOpen && (
        <div className={clsx(
          'absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50',
          'border border-gray-200',
          className
        )}>
          {children}
        </div>
      )}
    </div>
  );
};

interface NavbarDropdownItemProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}

const NavbarDropdownItem: React.FC<NavbarDropdownItemProps> = ({ children, href, onClick, className, ...props }) => {
  const baseClasses = 'block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100';
  const classes = clsx(baseClasses, className);

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      className={clsx(classes, 'w-full text-left')}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export { Navbar, NavbarBrand, NavbarNav, NavbarItem, NavbarDropdown, NavbarDropdownItem };