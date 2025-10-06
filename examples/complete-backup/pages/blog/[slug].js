export default function BlogPost({ slug }) {
  return (
    <div>
      <h1>Blog Post: {slug}</h1>
      <p>This is a dynamic blog post page.</p>
    </div>
  );
}

export async function getStaticPaths() {
  return {
    paths: [
      { params: { slug: 'hello-world' } },
      { params: { slug: 'nextjs-dynamic-sitemaps' } },
      { params: { slug: 'seo-best-practices' } },
    ],
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  return {
    props: {
      slug: params.slug,
    },
  };
}
