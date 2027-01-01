import Layout from "@/layout/Layout"; // Layout component
import Content from "@/myComponents/about/Content";
import WhoWeAre from "@/myComponents/about/WhoWeAre";
import WhyChooseUs from "@/myComponents/about/WhyChooseUs";
import WhatWeOffer from "@/myComponents/about/WhatWeOffer";
import { usePageMeta } from "@/hooks/usePageMeta";
import ContactSection from "@/myComponents/home/ContactSection";

const AboutUs = () => {
  usePageMeta({ page: "about" });
  return (
    <Layout>
      <Content />
      <WhoWeAre />
      <WhatWeOffer />
      <WhyChooseUs />
      <ContactSection />
    </Layout>
  );
};

export default AboutUs;
