export function CollectionCover({
  title,
  photo = "/editorial/bridal.webp",
}: {
  title: string;
  photo?: string | undefined;
}) {
  return (
    <div className="catalog-cover">
      <img src={photo} alt="" key={photo} />
      <div className="wrap animate-rise" key={title}>
        <p className="eyebrow">Rita Yazbeck</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
}
