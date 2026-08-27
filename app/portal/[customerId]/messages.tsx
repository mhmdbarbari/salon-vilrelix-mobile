import { ScreenContainer } from "@/components/ScreenContainer";
import { CustomerMessageForm } from "@/components/CustomerMessageForm";
import { useCustomerBundle } from "@/contexts/CustomerBundleContext";

export default function MessagesTab() {
  const { bundle } = useCustomerBundle();
  if (!bundle) return null;

  return (
    <ScreenContainer>
      <CustomerMessageForm customerId={bundle.customer.id} salonId={bundle.salon.id} />
    </ScreenContainer>
  );
}
