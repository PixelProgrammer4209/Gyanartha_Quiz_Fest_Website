import React from "react";
import { FEST } from "../data/placeholders";

const Footer = () => {
  const { email, phones } = FEST.contact;

  return (
    <footer className="border-t border-ivory/15 bg-ink text-ivory">
      <div className="container-page flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:py-7">
        <a
          href={`mailto:${email}`}
          className="link-underline inline-flex min-h-[36px] items-center self-start break-all transition-colors duration-200 hover:text-gold sm:min-h-0 sm:self-auto"
        >
          {email}
        </a>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {phones.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="link-underline inline-flex min-h-[36px] items-center whitespace-nowrap transition-colors duration-200 hover:text-gold sm:min-h-0"
            >
              {phone}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
