/** Tokens visuais alinhados à tela de login — reutilizados no tema e layouts. */
export const brandColors = {
  ink: '#0B0E14',
  inkSoft: '#121826',
  slate900: '#0F172A',
  slate600: '#64748B',
  slate400: '#94A3B8',
  slate200: '#E2E8F0',
  slate50: '#F8FAFC',
  indigo: '#6366F1',
  violet: '#7C3AED',
} as const;

export const brandGradients = {
  primary: 'linear-gradient(90deg, #2563EB 0%, #7C3AED 55%, #9333EA 100%)',
  primaryHover: 'linear-gradient(90deg, #1D4ED8 0%, #6D28D9 55%, #7E22CE 100%)',
  accent: 'linear-gradient(90deg, #60A5FA 0%, #A78BFA 55%, #C084FC 100%)',
  sidebar: 'linear-gradient(180deg, #0B0E14 0%, #121826 52%, #1a1033 100%)',
  icon: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
  navActive: 'linear-gradient(90deg, rgba(99,102,241,0.24) 0%, rgba(139,92,246,0.12) 100%)',
} as const;

export const brandShadows = {
  card: '0 4px 24px rgba(15,23,42,0.06)',
  cardHover: '0 8px 32px rgba(15,23,42,0.1)',
  button: '0 12px 28px rgba(79,70,229,0.28)',
  header: '0 1px 0 rgba(226,232,240,0.9)',
} as const;

/** Remove o fundo azul/amarelo do autofill do Chrome/Edge. */
const autofillReset = {
  WebkitBoxShadow: `0 0 0 1000px ${brandColors.slate50} inset`,
  WebkitTextFillColor: brandColors.slate900,
  caretColor: brandColors.slate900,
  transition: 'background-color 99999s ease-out 0s',
} as const;

export const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2.5,
    bgcolor: brandColors.slate50,
    '& fieldset': { borderColor: brandColors.slate200 },
    '&:hover fieldset': { borderColor: '#CBD5E1' },
    '&.Mui-focused fieldset': { borderColor: brandColors.indigo },
  },
  '& input': {
    '&:-webkit-autofill': autofillReset,
    '&:-webkit-autofill:hover': autofillReset,
    '&:-webkit-autofill:focus': autofillReset,
    '&:-webkit-autofill:active': autofillReset,
  },
} as const;
