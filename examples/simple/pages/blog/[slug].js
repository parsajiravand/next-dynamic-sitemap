export default function BlogPost({ slug }) {
  return (
    <div>
      <h1>Blog: {slug}</h1>
      <p>This is a blog post.</p>
    </div>
  );
}

export async function getStaticPaths() {
  return {
    paths: [
      { params: { slug: 'hello-world' } },
      { params: { slug: 'getting-started' } },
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
