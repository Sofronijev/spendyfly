import React from "react";
import HeaderTextButton from "components/Header/HeaderTextButton";
import { useAppNavigation } from "navigation/routes";
import { upcomingPaymentStrings } from "constants/strings";

const ManageUpcomingPaymentsButton: React.FC = () => {
  const navigation = useAppNavigation();
  return (
    <HeaderTextButton onPress={() => navigation.navigate("ManageUpcomingPayments")}>
      {upcomingPaymentStrings.manage}
    </HeaderTextButton>
  );
};

export default ManageUpcomingPaymentsButton;
