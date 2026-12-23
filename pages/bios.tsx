import Bios from "@/components/bios/Bios";
import SiteHead from "@/components/SiteHead";
import { getPortfolioProps, PortfolioProps } from "@/utils/getPortfolioProps";

export default function BiosPage(props: PortfolioProps) {
  return (
    <>
      <SiteHead pageInfo={props.pageInfo} version="bios" />
      <Bios {...props} />
    </>
  );
}

export const getStaticProps = getPortfolioProps;
