import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";

// Simple layout for text pages such as Privacy and Terms.
const TextPage = ({ title, description, sections }) => {
  usePageMeta(title, description);
  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-4 py-12 leading-relaxed text-gray-700">
        <h1 className="text-3xl font-bold text-gray-900 lg:text-4xl">{title}</h1>
        {sections.map(({ heading, body }) => (
          <section key={heading} className="mt-8">
            <h2 className="mb-2 text-xl font-semibold text-gray-900">{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </article>
    </Layout>
  );
};

export default TextPage;
