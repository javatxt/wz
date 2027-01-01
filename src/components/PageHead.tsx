export default function PageHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <section className="page-head">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {sub && <p className="sub">{sub}</p>}
    </section>
  );
}
