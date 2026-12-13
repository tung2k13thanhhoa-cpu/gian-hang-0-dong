/**
 * Kiểm tra định dạng số điện thoại Việt Nam (10 chữ số, bắt đầu bằng 0)
 */
export function isValidVNPhone(phone) {
  const cleaned = phone.trim();
  return /^0\d{9}$/.test(cleaned);
}

/**
 * Kiểm tra định dạng email chuẩn
 */
export function isValidEmail(email) {
  const cleaned = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
}

/**
 * Validate toàn bộ form gửi quà
 */
export function validateGiftForm(values, t) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = t('validation.nameRequired');
  }

  if (!values.phone.trim()) {
    errors.phone = t('validation.phoneRequired');
  } else if (!isValidVNPhone(values.phone)) {
    errors.phone = t('validation.phoneInvalid');
  }

  if (!values.email.trim()) {
    errors.email = t('validation.emailRequired');
  } else if (!isValidEmail(values.email)) {
    errors.email = t('validation.emailInvalid');
  }

  return errors;
}