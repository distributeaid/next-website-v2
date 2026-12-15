import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Inset,
  Link,
  Text,
  Badge,
} from "@radix-ui/themes";
import { FC, forwardRef } from "react";
import { FallbackImage } from "@/components/image/FallbackImage";
import { StandInPhoto } from "@/components/image/StandInPhoto";
import FundProgress from "@/components/donate/FundProgress";
import currencyFormatter from "@/utils/currencyFormatter";

type Props = {
  imgSrc: string | undefined;
  imgAlt: string;
  title: string;
  raised: number;
  goal: number;
  donateLink: string;
  isFeatured?: boolean;
  fallbackIndex?: number;
};

// enable RadixUI's asChild functionality for callig code
// https://www.radix-ui.com/primitives/docs/guides/composition#composing-with-your-own-react-components
const CampaignCard: FC<Props> = forwardRef<HTMLDivElement, Props>(
  (
    {
      imgSrc = "/images/photos/photo-ukr-donation-02.webp",
      imgAlt = "",
      title = "Untitled Campaign",
      raised = 0,
      goal = 0,
      donateLink = "#",
      isFeatured = false,
      fallbackIndex = 0,
      ...props
    },
    forwardedRef,
  ) => {
    return (
      <Box asChild maxWidth="373px" ref={forwardedRef} {...props}>
        <Card>
          <Flex direction="column" justify={"between"} height={"100%"}>
            <Inset clip="padding-box" pb="current">
              {isFeatured ? (
                <Box top={"3"} left={"4"} position={"absolute"}>
                  <Badge className="text-black bg-white">Featured</Badge>
                </Box>
              ) : (
                raised >= 75 && (
                  <Box top={"3"} left={"4"} position={"absolute"}>
                    <Badge className="text-black bg-white">Close!!</Badge>
                  </Box>
                )
              )}
              <FallbackImage
                src={imgSrc}
                alt={imgAlt}
                height={256}
                width={1200}
                sizes={"100vw"}
                className="block object-cover width-full bg-blue-900 h-[150px]"
                fallback={
                  <StandInPhoto
                    index={fallbackIndex}
                    height={256}
                    width={1200}
                    sizes={"100vw"}
                    className="block object-cover width-full bg-blue-900 h-[150px]"
                  />
                }
              />
              <FundProgress raised={raised} />
            </Inset>
            <Box mx="1" mt="3">
              <Heading
                as="h3"
                size="8"
                weight="regular"
                color="blue"
                highContrast
              >
                {title}
              </Heading>
              <Box asChild mb="4">
                <Text size="3">Goal: {currencyFormatter(goal, "$")}</Text>
              </Box>
            </Box>
            <Flex gap="2" wrap={"wrap"} mx="1" mb="3" mt="auto">
              <Box px="4" py="2" asChild>
                <Button
                  className="bg-navy-600 hover:bg-navy-500 h-[44px]"
                  asChild
                >
                  <Link href={donateLink} size="3">
                    Donate now
                  </Link>
                </Button>
              </Box>
            </Flex>
          </Flex>
        </Card>
      </Box>
    );
  },
);

CampaignCard.displayName = "CampaignCard";

export default CampaignCard;
