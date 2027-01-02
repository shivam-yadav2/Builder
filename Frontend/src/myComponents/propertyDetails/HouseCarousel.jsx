import Media from "@/components/common/Media";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const HouseCarousel = ({ title, images }) => {
  const photos = images?.length ? images : [null];
  return (
    <div className="w-full py-5 md:py-8">
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent className="-ml-2">
          {photos.map((image, index) => (
            <CarouselItem key={image || index} className="basis-full pl-2">
              <Media
                path={image}
                alt={`${title}, photo ${index + 1} of ${photos.length}`}
                eager={index === 0}
                className="h-[30vh] w-full rounded-lg bg-gray-100 object-cover md:h-[40vh] lg:h-[70vh]"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        {photos.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
          </>
        )}
      </Carousel>
    </div>
  );
};

export default HouseCarousel;
