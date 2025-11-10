import React from "react";
import { ClipboardListIcon, UserCircleIcon, StarIcon, TagsIcon } from "./Icons";

const QuickLinksGrid = () => {
  const links = [
    { title: "Book New Service", desc: "Find a perfect vendor for your next event.", color: "bg-green-500", icon: ClipboardListIcon },
    { title: "Edit Profile", desc: "Update your contact and payment details.", color: "bg-blue-500", icon: UserCircleIcon },
    { title: "Explore Special Offers", desc: "Find the latest discounts and deals.", color: "bg-red-500", icon: StarIcon },
    { title: "View Reviews", desc: "See what others say about your vendors.", color: "bg-yellow-500", icon: TagsIcon },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {links.map((link) => (
        <a
          key={link.title}
          href="#"
          className={`p-5 rounded-xl text-white shadow-lg transition transform hover:-translate-y-1 ${link.color}`}
        >
          <link.icon className="w-8 h-8 mb-2" />
          <h4 className="text-lg font-bold">{link.title}</h4>
          <p className="text-sm opacity-90">{link.desc}</p>
        </a>
      ))}
    </div>
  );
};

export default QuickLinksGrid;
