import CtaButton from "@/components/common/CtaButton";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";

const NotFound = () => {
  usePageMeta({ title: "Page not found", hidden: true });
  return (
    <Layout>
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 p-6 text-center">
        <p className="text-6xl font-bold text-[#004e2e]">404</p>
        <h1 className="text-2xl font-bold">We could not find this page</h1>
        <p className="text-gray-600">The address may be wrong, or the page may have moved.</p>
        <CtaButton title="Go to homepage" to="/" />
      </div>
    </Layout>
  );
};

export default NotFound;
