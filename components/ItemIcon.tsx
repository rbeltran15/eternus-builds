import { itemImage, type Item } from "@/lib/api";

const SLOT_BORDER: Record<string, string> = {
  weapon: "border-weapon bg-weapon/15",
  spirit: "border-spirit bg-spirit/15",
  vitality: "border-vitality bg-vitality/15",
};

export default function ItemIcon({ item, size = 40, title }: { item: Item; size?: number; title?: string }) {
  const src = itemImage(item);
  return (
    <div
      title={title ?? item.name}
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-md border-2 ${SLOT_BORDER[item.item_slot_type] ?? "border-line"}`}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={item.name} className="h-[75%] w-[75%] object-contain" />
      )}
    </div>
  );
}
