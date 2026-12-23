// ВРЕМЕННО, только для проверки превью: страница в рамке телефона. В main не попадает.
export default function P({ u }) {
  return <iframe src={u} style={{ width: 390, height: 844, border: 0, display: 'block', margin: '0 auto' }} />;
}
export function getServerSideProps({ query }) {
  const u = String(query.u || '/');
  return u.startsWith('/') && !u.startsWith('//') && process.env.VERCEL_ENV !== 'production' ? { props: { u } } : { notFound: true };
}
