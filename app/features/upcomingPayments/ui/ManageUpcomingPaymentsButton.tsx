import React from "react";
import HeaderTextButton from "components/Header/HeaderTextButton";
import { useAppNavigation } from "navigation/routes";
import { useTranslation } from "react-i18next";

const ManageUpcomingPaymentsButton: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useAppNavigation();
  return (
    <HeaderTextButton onPress={() => navigation.navigate("ManageUpcomingPayments")}>
      {t("upcomingPayment.manage")}
    </HeaderTextButton>
  );
};

export default ManageUpcomingPaymentsButton;
