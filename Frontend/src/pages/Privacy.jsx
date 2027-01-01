import TextPage from "@/components/common/TextPage";
import { useSite } from "@/hooks/useSite";
import { formatPhone } from "@/lib/company";

// Draft wording that describes what this website does. Have it reviewed before
// relying on it, and update it whenever the forms or services change.
const sectionsFor = (business) => [
  {
    heading: "What we collect",
    body: "When you send a form we receive the details you enter: your name, phone number, email address, budget, location, area and message, depending on the form.",
  },
  {
    heading: "Why we use it",
    body: "We use these details to answer your enquiry, contact you about it and keep track of its progress.",
  },
  {
    heading: "Who can see it",
    body: "Our staff can see your enquiry. It is stored with the hosting and database providers that run this website.",
  },
  {
    heading: "Other services",
    body: "Property pages show a map from Google, and our contact and social links open other websites. Those companies have their own privacy policies.",
  },
  {
    heading: "Saved properties",
    body: "If you save a property, the list is kept in your own browser and is not sent to us.",
  },
  {
    heading: "Your choices",
    body: `To see, correct or delete the details you sent us, email ${business.email} or call ${formatPhone(business.phone)}.`,
  },
];

const Privacy = () => {
  const { business } = useSite();
  return <TextPage page="privacy" title="Privacy Policy" sections={sectionsFor(business)} />;
};

export default Privacy;
