"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { CheckCircle2, X } from "lucide-react";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { WHATSAPP_LINK } from "@/lib/constants";

interface OrderDetails {
  customerName: string;
  phone: string;
  productType: string;
}

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWhatsappClick?: () => void;
  orderDetails?: OrderDetails;
}

export default function SuccessModal({ isOpen, onClose, onWhatsappClick, orderDetails }: SuccessModalProps) {
  const t = useTranslations("products.success");
  const tp = useTranslations("products");

  const PRODUCT_KEY: Record<string, string> = {
    "auto-tap": "autoTap",
    "digital-cards": "digitalCards",
    "business-tap": "businessTap",
  };

  const productLabel = orderDetails
    ? tp(`${PRODUCT_KEY[orderDetails.productType] || orderDetails.productType}.title`)
    : "";

  const whatsappText = t("whatsappMessage", {
    product: productLabel,
    name: orderDetails?.customerName || "",
    phone: orderDetails?.phone || "",
  });
  const whatsappUrl = `${WHATSAPP_LINK}?text=${encodeURIComponent(whatsappText)}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            className="relative glass-strong bg-dark-card border border-white/10 rounded-2xl p-8 max-w-md w-full mx-4 text-center"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 end-4 text-slate-muted hover:text-slate-light transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-full bg-nardo/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-nardo" />
            </div>

            <h3 className="text-2xl font-bold text-slate-light mb-4">
              {t("title")}
            </h3>

            <p className="text-slate-muted text-sm mb-6 leading-relaxed">
              {t("description")}
            </p>

            <PrimaryButton
              onClick={() => {
                window.open(whatsappUrl, "_blank", "noopener,noreferrer");
                onWhatsappClick?.();
              }}
            >
              {t("whatsappBtn")}
            </PrimaryButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
