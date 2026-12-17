import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sheet lost">
      <h1 className="title">This page isn’t here.</h1>
      <p>It may have moved. Try one of these.</p>
      <div>
        <Link className="press" href="/">Home</Link>
        <Link className="press" href="/work">Our work</Link>
        <Link className="press" href="/#contact">Contact us</Link>
      </div>
    </section>
  );
}
