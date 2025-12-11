import React from 'react';
import { APP_NAME } from '../constants';

interface Props {
  title: string;
}

const Header: React.FC<Props> = ({ title }) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20 h-16 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger could go here */}
        <h1 className="font-bold text-gray-800 text-xl">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
         <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full">
           <div className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </div>
           <span className="text-xs font-medium text-gray-600">System Active</span>
         </div>
      </div>
    </header>
  );
};

export default Header;