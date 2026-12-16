import type { Metadata } from "next";
import Link from "next/link";
import { listMinis, primaryImage } from "@/lib/catalog";
import { ArtImage } from "@/components/site/art-image";
import { WallLabel } from "@/components/site/wall-label";
import { SoldDot } from "@/components/site/status-mark";
import { FilterLinks, ShopTabs } from "@/components/shop/shop-tabs";

export const metadata: Metadata = {
  title: "Mini original paintings for sale in Tanzania",
  description: "Small original paintings from a Dar es Salaam studio. Each is one of one and signed.",
};

export default async function MinisPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show = "all" } = await searchParams;
  const all = await listMinis();
  const counts = {
    all: all.length,
    available: all.filter((a) => a.status === "available").length,
    sold: all.filter((a) => a.status === "sold").length,
  };
  const works = show === "available" ? all.filter((a) => a.status === "available") : show === "sold" ? all.filter((a) => a.status === "sold") : all;

  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-10 md:px-10 md:pt-16">
      <ShopTabs active="minis" />
      <div className="mt-6 flex flex-col gap-6 border-b border-rule pb-8 md:flex-row md:items-end md:justify-between">
        <p className="max-w-xl text-stone">
          Small original paintings. Each one is one of one and signed. Sold works remain here, marked with a red dot.
        </p>
        <FilterLinks
          base="/shop/minis"
          current={show}
          options={[
            { value: "all", label: "All", count: counts.all },
            { value: "available", label: "Available", count: counts.available },
            { value: "sold", label: "Sold", count: counts.sold },
          ]}
        />
      </div>

      {works.length === 0 ? (
        <p className="py-24 text-stone">
          {all.length === 0 ? (
            <>New minis are coming soon. <Link href="/shop/originals" className="link">Browse the originals</Link></>
          ) : (
            <>No works match this filter. <Link href="/shop/minis" className="link">Show all minis</Link></>
          )}
        </p>
      ) : (
        <ul className="grid gap-x-10 gap-y-16 pt-12 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w, i) => (
            <li key={w.id}>
              <Link href={`/artwork/${w.slug}`} className="group block">
                <div className="relative">
                  <ArtImage
                    image={primaryImage(w)}
                    title={w.title}
                    box="aspect-[4/5]"
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    priority={i < 3}
                    className="transition-opacity duration-300 group-hover:opacity-90"
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <WallLabel artwork={w} size="sm" />
                  {w.status === "sold" && <span className="relative mt-2 block size-4"><SoldDot /></span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
