import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const OFFERS = [
  {
    title: "Buy Property",
    text: "Homes and plots for sale",
    image: "/assets/img/about2.webp",
    to: "/property",
  },
  {
    title: "Sell Property",
    text: "Help from listing to final sale",
    image: "/assets/img/image6.webp",
    to: "/contact",
  },
  {
    title: "Home Construction",
    text: "See projects we have built",
    image: "/assets/img/about3.webp",
    to: "/projects",
  },
];

const WhatWeOffer = () => (
  <section className="mt-10 bg-[#F5F5F5] p-5 md:mb-10 md:p-10">
    <h2 className="mb-10 text-center text-3xl font-bold lg:text-4xl">What We Offer</h2>
    <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
      {OFFERS.map(({ title, text, image, to }) => (
        <Link
          key={title}
          to={to}
          className="group relative block aspect-[4/3] overflow-hidden rounded-xl shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400"
        >
          <img
            src={image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/40 to-black/10 p-6 text-white">
            <h3 className="flex items-center gap-1 text-xl font-semibold">
              {title} <ArrowUpRight className="size-5" />
            </h3>
            <p>{text}</p>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export default WhatWeOffer;
