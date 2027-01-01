import TextPage from "@/components/common/TextPage";
import { COMPANY } from "@/lib/company";

// Draft wording. Have it reviewed before relying on it.
const SECTIONS = [
  {
    heading: "About this website",
    body: `This website is run by ${COMPANY.name}, ${COMPANY.address}, ${COMPANY.region}. It gives information about properties and construction services.`,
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
    body: `Email ${COMPANY.email} or call ${COMPANY.phone}.`,
  },
];

const Terms = () => (
  <TextPage
    title="Terms of Service"
    description={`Terms for using the ${COMPANY.name} website.`}
    sections={SECTIONS}
  />
);

export default Terms;
