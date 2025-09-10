import React from 'react';
import { Menu } from 'lucide-react';
import { Button } from './ui/button';

const UserMenu: React.FC = () => {
    return (
        <div className="flex items-center space-x-4">
            <Button className="hidden md:block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Login
            </Button>
            <Button className="md:hidden p-2 rounded-lg hover:bg-gray-100">
                <Menu className="w-6 h-6 text-gray-700" />
            </Button>
        </div>
    );
}

export default UserMenu;