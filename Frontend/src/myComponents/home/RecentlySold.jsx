import { CheckCircle2, MapPin } from "lucide-react";
import Media from "@/components/common/Media";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useShowcase } from "@/hooks/useShowcase";

const RecentlySold = () => {
  const { items } = useShowcase("sold");
  if (!items.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="text-[15px] font-semibold text-[#1257c4]">Our Track Record</span>
        <h2 className="text-3xl font-bold md:text-4xl">Recently Sold Properties</h2>
        <p className="text-gray-600">Real deals we've closed for our clients.</p>
      </div>

      <div
        tabIndex={0}
        role="group"
        aria-label="Recently sold properties"
        className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-4 max-sm:*:w-[82%] max-sm:*:shrink-0 max-sm:*:snap-start"
      >
        {items.slice(0, 6).map((item) => (
          <Card key={item._id} className="gap-0 overflow-hidden py-0 hover:shadow-lg">
            <div className="relative h-52 bg-gray-100">
              <Media
                path={item.images?.[0]}
                alt={item.name}
                className="h-full w-full object-cover"
              />
              <Badge className="absolute right-3 top-3 bg-green-700 text-white">
                <CheckCircle2 /> Sold
              </Badge>
            </div>
            <CardContent className="space-y-1 p-4">
              <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
              <p className="flex items-center gap-1 text-sm text-gray-600">
                <MapPin className="h-4 w-4" /> {item.location}
              </p>
              <p className="font-semibold text-[#1257c4]">{item.sold_price}</p>
              {item.sold_date && (
                <p className="text-xs text-gray-600">
                  Closed on {new Date(item.sold_date).toLocaleDateString("en-IN")}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default RecentlySold;
