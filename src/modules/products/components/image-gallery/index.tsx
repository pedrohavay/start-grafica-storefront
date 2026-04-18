import { HttpTypes } from "@medusajs/types"
import { Container } from "@medusajs/ui"
import Image from "next/image"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  const [firstImage, ...restImages] = images

  if (!firstImage) {
    return null
  }

  return (
    <div className="flex items-start relative">
      <div className="flex flex-col flex-1 gap-4">
        <Container
          key={firstImage.id}
          className="relative aspect-[16/9] w-full overflow-hidden bg-ui-bg-subtle"
          id={firstImage.id}
        >
          {!!firstImage.url && (
            <Image
              src={firstImage.url}
              priority
              className="absolute inset-0 rounded-rounded"
              alt="Product image 1"
              fill
              sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
              style={{
                objectFit: "cover",
              }}
            />
          )}
        </Container>

        {restImages.length > 0 && (
          <div className="flex gap-4">
            {restImages.map((image, index) => (
              <Container
                key={image.id}
                className="relative aspect-square flex-1 min-w-0 overflow-hidden bg-ui-bg-subtle"
                id={image.id}
              >
                {!!image.url && (
                  <Image
                    src={image.url}
                    priority={index <= 1}
                    className="absolute inset-0 rounded-rounded"
                    alt={`Product image ${index + 2}`}
                    fill
                    sizes="(max-width: 576px) 140px, (max-width: 768px) 180px, (max-width: 992px) 240px, 200px"
                    style={{
                      objectFit: "cover",
                    }}
                  />
                )}
              </Container>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageGallery
