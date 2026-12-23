import SiteHead from "@/components/SiteHead";
import Terminal from "@/components/terminal/Terminal";
import { getPortfolioProps, PortfolioProps } from "@/utils/getPortfolioProps";

export default function TerminalPage(props: PortfolioProps) {
  return (
    <>
      <SiteHead pageInfo={props.pageInfo} version="terminal" />
      <Terminal {...props} />
    </>
  );
}

export const getStaticProps = getPortfolioProps;
