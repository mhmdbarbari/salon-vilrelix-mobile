import { ScreenContainer } from "@/components/ScreenContainer";
import { ServicesPriceList } from "@/components/ServicesPriceList";
import { useCustomerBundle } from "@/contexts/CustomerBundleContext";

export default function ServicesTab() {
  const { bundle } = useCustomerBundle();
  if (!bundle) return null;

  return (
    <ScreenContainer>
      <ServicesPriceList services={bundle.services} />
    </ScreenContainer>
  );
}
