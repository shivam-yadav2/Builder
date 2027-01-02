import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
import { mediaUrl } from "@/lib/media";

// Shows real reviews only. With none to show, the whole section is hidden.
const Testimonial = () => {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get("/testimonial/get-all")
      .then((res) => active && setTestimonials(res.data?.data || []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!testimonials.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-15 text-center sm:px-6 lg:px-8">
      <span className="text-[15px] font-semibold text-[#1257c4]">Our Testimonials</span>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">What Our Clients Say</h2>

      <Swiper
        modules={[Pagination]}
        spaceBetween={24}
        slidesPerView={1}
        breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
        pagination={{ clickable: true }}
        className="mt-9"
      >
        {testimonials.map(({ _id, name, role, text, avatar, rating = 5 }) => (
          <SwiperSlide key={_id} className="h-auto pb-4">
            <Card className="h-full bg-white shadow-md">
              <CardContent className="flex h-full flex-col justify-between gap-6">
                <blockquote className="italic">"{text}"</blockquote>
                <div className="flex items-center gap-4 text-left">
                  <Avatar className="h-14 w-14 border-2 border-gray-300">
                    {avatar && <AvatarImage src={mediaUrl(avatar)} alt="" />}
                    <AvatarFallback>{name?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{name}</p>
                    <p className="text-sm text-gray-600">{role}</p>
                    <div role="img" aria-label={`${rating} out of 5 stars`} className="mt-1 flex">
                      {[...Array(rating)].map((_, i) => (
                        <FaStar key={i} className="text-amber-500" />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default Testimonial;
