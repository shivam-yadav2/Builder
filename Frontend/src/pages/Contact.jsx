import { ArrowRight, CheckCircle2, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import LeadForm from "@/components/forms/LeadForm";
import { CONTACT_FORM } from "@/components/forms/leadForms";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";
import { COMPANY, SOCIAL_LINKS } from "@/lib/company";

const CONTACT_ITEMS = [
  {
    title: "Chat to Sales",
    description: "Speak to our friendly team",
    icon: <MessageSquare className="w-6 h-6" />,
    action: "WhatsApp Us",
    detail: COMPANY.whatsapp,
    link: COMPANY.whatsappLink,
    bgColor: "bg-green-50",
    iconColor: "text-green-700",
    borderColor: "border-green-200",
  },
  {
    title: "Email Support",
    description: "We're here to help you",
    icon: <Mail className="w-6 h-6" />,
    action: "Send Email",
    detail: COMPANY.email,
    link: COMPANY.emailLink,
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
    borderColor: "border-blue-200",
  },
  {
    title: "Visit Our Office",
    description: "Come see us in person",
    icon: <MapPin className="w-6 h-6" />,
    action: "Get Directions",
    detail: COMPANY.address,
    link: COMPANY.mapLink,
    bgColor: "bg-purple-50",
    iconColor: "text-purple-600",
    borderColor: "border-purple-200",
  },
  {
    title: "Call Us Direct",
    description: "Mon-Fri 8 AM – 6 PM",
    icon: <Phone className="w-6 h-6" />,
    action: "Call Now",
    detail: COMPANY.phone,
    link: COMPANY.phoneLink,
    bgColor: "bg-orange-50",
    iconColor: "text-orange-600",
    borderColor: "border-orange-200",
  },
];

const Contact = () => {
  usePageMeta(
    "Contact Us",
    `Contact ${COMPANY.name} by phone, WhatsApp, email or at our Lucknow office.`
  );

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-green-600 via-green-700 to-green-800 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        <div className="container mx-auto px-4 py-16 lg:py-24 relative">
          <div className="text-center text-white">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Get in Touch with
              <span className="block text-green-200">Rsus B2S Builders and Constructions</span>
            </h1>
            <p className="text-xl lg:text-2xl text-green-100 max-w-3xl mx-auto mb-8 leading-relaxed">
              Ready to build your dream? We're here to bring your vision to life with our expert
              construction and development services.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <div className="flex items-center gap-2 text-green-200">
                <CheckCircle2 className="w-5 h-5" />
                <span>Expert Consultation</span>
              </div>
              <div className="flex items-center gap-2 text-green-200">
                <CheckCircle2 className="w-5 h-5" />
                <span>Quick Response</span>
              </div>
              <div className="flex items-center gap-2 text-green-200">
                <CheckCircle2 className="w-5 h-5" />
                <span>Professional Service</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-16 lg:py-20">
          {/* Contact Cards */}
          <div className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Multiple Ways to Reach Us
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Choose the most convenient way to get in touch with our team
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {CONTACT_ITEMS.map((item, i) => (
                <Card
                  key={i}
                  className={`group relative overflow-hidden border-2 ${item.borderColor} hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer`}
                >
                  <div className="p-6">
                    <div
                      className={`inline-flex p-3 rounded-full ${item.bgColor} ${item.iconColor} mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 mb-4 text-sm">{item.description}</p>
                    <p className="text-sm text-gray-600 mb-4">{item.detail}</p>
                    <Button
                      className="w-full bg-green-700 hover:bg-green-700 text-white group-hover:scale-105 transition-all duration-300"
                      asChild
                    >
                      <a
                        href={item.link}
                        target={item.link.startsWith("http") ? "_blank" : undefined}
                        rel={item.link.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="flex items-center justify-center gap-2"
                      >
                        {item.action}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </Button>
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-green-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Card>
              ))}
            </div>
          </div>

          {/* Social Media Section */}
          <div className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Connect With Us</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Follow us on social media for updates and project showcases
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <Card
                  key={label}
                  className="group relative overflow-hidden border-2 border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-emerald-200 bg-emerald-50 text-emerald-700"
                >
                  <div className="p-6 text-center">
                    <div className="inline-flex p-3 rounded-full  mb-4 group-hover:scale-110 transition-transform duration-300 border-emerald-200 bg-emerald-50 text-emerald-700">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{label}</h3>
                    <Button
                      className="bg-green-700 hover:bg-green-700 text-white group-hover:scale-105 transition-all duration-300"
                      asChild
                    >
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        Follow Us
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Contact Form Section */}
          <div className="relative">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Send Us a Message
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Fill out the form below and we'll get back to you within 24 hours
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="relative">
                {/* Background Decoration */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-700 to-green-800 rounded-3xl transform rotate-1 scale-105 opacity-10" />

                {/* Form Card */}
                <Card className="relative bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-2xl overflow-hidden">
                  <div className="p-8 lg:p-12">
                    <LeadForm form={CONTACT_FORM} submitLabel="Send Message" />
                  </div>

                  {/* Decorative elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400/20 to-transparent rounded-full -translate-y-16 translate-x-16" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-green-400/20 to-transparent rounded-full translate-y-12 -translate-x-12" />
                </Card>
              </div>
            </div>
          </div>

          {/* Bottom Section - Additional Info */}
          <div className="mt-20 text-center">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-4xl mx-auto border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Why Choose Rsus B2S Builders and Constructions?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Expert Team</h4>
                  <p className="text-gray-600 text-sm">
                    Professional construction experts with years of experience
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Quality Assured</h4>
                  <p className="text-gray-600 text-sm">
                    We guarantee high-quality materials and workmanship
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">On-Time Delivery</h4>
                  <p className="text-gray-600 text-sm">
                    We respect your timeline and deliver projects on schedule
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
