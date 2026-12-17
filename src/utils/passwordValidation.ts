export type PasswordDraft = { currentPassword: string; newPassword: string; confirmation: string };
export type PasswordErrors = Partial<Record<keyof PasswordDraft, string>>;

export function validatePasswordDraft(draft: PasswordDraft): PasswordErrors {
  const errors: PasswordErrors = {};
  const bytes = (value: string) => new TextEncoder().encode(value).length;
  if (!draft.currentPassword) errors.currentPassword = "Vui lòng nhập mật khẩu hiện tại.";
  else if (bytes(draft.currentPassword) > 72) errors.currentPassword = "Mật khẩu hiện tại tối đa 72 byte UTF-8.";
  if (!draft.newPassword) errors.newPassword = "Vui lòng nhập mật khẩu mới.";
  else if (draft.newPassword.length < 8) errors.newPassword = "Mật khẩu mới tối thiểu 8 ký tự.";
  else if (bytes(draft.newPassword) > 72) errors.newPassword = "Mật khẩu mới tối đa 72 byte UTF-8.";
  else if (!/[A-Za-z]/.test(draft.newPassword) || !/\d/.test(draft.newPassword)) errors.newPassword = "Mật khẩu mới phải có chữ cái và chữ số.";
  else if (draft.newPassword === draft.currentPassword) errors.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại.";
  if (!draft.confirmation) errors.confirmation = "Vui lòng nhập lại mật khẩu mới.";
  else if (draft.confirmation !== draft.newPassword) errors.confirmation = "Hai mật khẩu mới không khớp.";
  return errors;
}
