export interface LegalIdentity {
  companyName: string;
  legalForm: string;
  address: string;
  email: string;
  phone: string;
  vatNumber: string;
  enterpriseNumber: string;
  complete: boolean;
}

const PLACEHOLDERS = {
  companyName: '[BEDRIJFSNAAM]',
  legalForm: '[RECHTSVORM, bv. eenmanszaak of bv]',
  address: '[STRAAT EN NUMMER, POSTCODE EN GEMEENTE, België]',
  email: '[E-MAILADRES]',
  phone: '[TELEFOONNUMMER]',
  vatNumber: '[BTW-NUMMER, bv. BE0xxx.xxx.xxx]',
  enterpriseNumber: '[ONDERNEMINGSNUMMER / KBO]',
};

function read(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value || fallback;
}

/** Seller details for the legal templates. Unset variables stay as visible placeholders. */
export function getLegalIdentity(): LegalIdentity {
  const companyName = read('LEGAL_COMPANY_NAME', PLACEHOLDERS.companyName);
  const legalForm = read('LEGAL_FORM', PLACEHOLDERS.legalForm);
  const address = read('LEGAL_ADDRESS', PLACEHOLDERS.address);
  const email = read('LEGAL_EMAIL', read('ORDER_NOTIFY_EMAIL', PLACEHOLDERS.email));
  const phone = read('LEGAL_PHONE', PLACEHOLDERS.phone);
  const vatNumber = read('LEGAL_VAT_NUMBER', PLACEHOLDERS.vatNumber);
  const enterpriseNumber = read('LEGAL_KBO', PLACEHOLDERS.enterpriseNumber);
  const values = [companyName, legalForm, address, email, phone, vatNumber, enterpriseNumber];
  return {
    companyName,
    legalForm,
    address,
    email,
    phone,
    vatNumber,
    enterpriseNumber,
    complete: values.every((value) => !value.startsWith('[')),
  };
}

export function legalTemplatesPending(): boolean {
  return process.env.NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE !== 'true';
}
