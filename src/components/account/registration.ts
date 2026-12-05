export const BASIC_REGISTRATION_FEE = 2000;
export function registrationStatus(brCode: string | null) {
  return brCode ? "Payment pending" : "Not registered";
}
