import { ScreenContainer } from "@/components/ScreenContainer";
import { BookingForm } from "@/components/BookingForm";
import { useCustomerBundle } from "@/contexts/CustomerBundleContext";

export default function BookingTab() {
  const { bundle } = useCustomerBundle();
  if (!bundle) return null;

  return (
    <ScreenContainer>
      <BookingForm
        salonId={bundle.salon.id}
        services={bundle.services}
        staff={bundle.staff}
        prefillName={bundle.customer.fullName}
        prefillPhone={bundle.customer.phone}
      />
    </ScreenContainer>
  );
}
