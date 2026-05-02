export default function ProductCard({
  title,
  category,
  price,
  imageSrc,
  imageAlt,
}) {
  return (
    <div className="group cursor-pointer">
      <div className="bg-surface-container-lowest mb-6 overflow-hidden">
        <img
          alt={imageAlt || title}
          className="w-full aspect-[1/1] object-cover transition-transform duration-700 group-hover:scale-105"
          src={imageSrc}
        />
      </div>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-body text-lg text-on-surface mb-1 group-hover:text-secondary transition-colors">
            {title}
          </h3>
          <p className="font-label text-[10px] tracking-widest uppercase text-outline">
            {category}
          </p>
        </div>
        <span className="font-body text-on-surface">{price}</span>
      </div>
    </div>
  );
}
