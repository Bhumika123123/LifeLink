/** White rounded card - the basic building block of every page. `as` lets it render as <article>, <section>... */
export default function Card({ as = "div", className = "", children, ...props }) {
  const Tag = as;
  return (
    <Tag className={`card ${className}`} {...props}>
      {children}
    </Tag>
  );
}
