import { MarketplaceHomeView } from "@/components/MarketplaceHomeView";

export interface HomePageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default function HomePage(_props: HomePageProps) {
  return <MarketplaceHomeView />;
}
