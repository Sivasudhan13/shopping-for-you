// Modular & configurable shipping calculator.
// Supports flat-rate, free-threshold, express shipping, and Indian pincode validation.

function validateIndianPincode(pincode) {
  return /^[1-9][0-9]{5}$/.test(String(pincode || '').trim());
}

function calculateShipping({ subtotalAfterDiscount, shippingMethod = 'standard', settings }) {
  const config = settings?.shippingConfig || {};
  const flatRate = Number(config.flatRate ?? 49);
  const expressRate = Number(config.expressRate ?? 99);
  const freeThreshold = Number(config.freeShippingThreshold ?? 499);

  if (shippingMethod === 'express') {
    return expressRate;
  }

  if (subtotalAfterDiscount >= freeThreshold) {
    return 0;
  }

  return flatRate;
}

function checkPincodeServiceability(pincode) {
  if (!validateIndianPincode(pincode)) {
    return {
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian pincode.',
    };
  }
  return {
    serviceable: true,
    estimatedDays: '3-6 business days',
    message: 'Delivery available to this pincode.',
  };
}

module.exports = {
  validateIndianPincode,
  calculateShipping,
  checkPincodeServiceability,
};
