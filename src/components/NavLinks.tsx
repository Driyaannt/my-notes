import React from "react";

const NavLinks: React.FC = () => {
  return (
    <nav className="hidden md:flex space-x-6">
      <a href="/" className="text-gray-700 hover:text-blue-600 transition">
        Home
      </a>
    </nav>
  );
};

export default NavLinks;
