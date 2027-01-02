import TextPage from "@/components/common/TextPage";
import { useSite } from "@/hooks/useSite";
import { formatPhone } from "@/lib/company";

// Draft wording. Have it reviewed before relying on it.
const sectionsFor = (business) => [
  {
    heading: "About this website",
    body: `This website is run by ${business.name}, ${business.address}, ${business.region}. It gives information about properties and construction services.`,
  },
  {
    heading: "Property information",
    body: "We try to keep prices, sizes and availability correct, but they can change. Please confirm all details with us, and check the property documents, before making a decision.",
  },
  {
    heading: "Enquiries",
    body: "Sending a form is a request for us to contact you. It does not book a property or create a contract.",
  },
  {
    heading: "Using this website",
    body: "Please give correct details in our forms, and do not misuse the website or try to disrupt it.",
  },
  {
    heading: "Questions",
    body: `Email ${business.email} or call ${formatPhone(business.phone)}.`,
  },
];

const Terms = () => {
  const { business } = useSite();
  return <TextPage page="terms" title="Terms of Service" sections={sectionsFor(business)} />;
};

export default Terms;
