import React from "react";
import Link from "next/link";
import { SocialIcon } from "react-social-icons";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { Social } from "@/typings";

type Props = {
  socials: Social[];
};

function Header({ socials }: Props) {
  return (
    <header className="fixed top-0 inset-x-0 z-30 overflow-hidden bg-[#F8F8F8]/80 backdrop-blur-sm">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-5 py-3">
        <motion.div
          initial={{ x: -200, opacity: 0, scale: 0.5 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
          className="flex flex-row items-center"
        >
          {socials?.map((social) => (
            <SocialIcon
              key={social._id}
              url={social.url}
              label={social.title}
              target="_blank"
              rel="noopener noreferrer"
              fgColor="gray"
              bgColor="transparent"
            />
          ))}
        </motion.div>

        <motion.div
          initial={{ x: 200, opacity: 0, scale: 0.5 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
        >
          <Link
            href="#contact"
            aria-label="Get in touch"
            className="flex items-center gap-3 p-3 text-gray-500 hover:text-[#2C6975] transition-colors"
          >
            <EnvelopeIcon className="h-6 w-6" />
            <span className="uppercase hidden md:inline text-sm">
              Get in touch
            </span>
          </Link>
        </motion.div>
      </div>
    </header>
  );
}

export default Header;
