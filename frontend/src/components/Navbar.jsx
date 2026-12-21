import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold">
          Gyanartha Quiz Fest
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/register" className="hover:text-yellow-30">Register</Link>
          {/* Auth buttons would go here */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;