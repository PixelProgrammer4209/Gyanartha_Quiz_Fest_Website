import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white text-center py-8">
      <div className="max-w-7xl mx-auto">
        <p>&copy; {new Date().getFullYear()} Gyanartha Quiz Fest. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;