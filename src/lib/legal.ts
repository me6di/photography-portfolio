export const DEFAULT_USER_AGREEMENT = `User Agreement

All photographs and texts published on this website are original works copyrighted by the owner.

Viewing this portfolio and referencing its contents for academic study, personal appreciation, and admissions or scholarship evaluation is permitted.

Commercial use, redistribution, reproduction, modification, editing, or any use of the photographs or texts for training artificial intelligence or machine-learning models is prohibited without prior written permission from the copyright owner.

By continuing to browse this website, you acknowledge these terms.`;

export function getDefaultUserAgreement(): string {
  return DEFAULT_USER_AGREEMENT;
}

export function hasUserAgreement(value: string | null | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function resolveCopyrightName(
  ownerName: string | null | undefined,
  siteTitle: string,
): string {
  const trimmedOwnerName = ownerName?.trim() ?? "";
  return trimmedOwnerName.length > 0 ? trimmedOwnerName : siteTitle;
}
